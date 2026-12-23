import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  browserEnv,
  openBrowser,
  pageOptions,
  paintStory,
  type BrowserLike,
  type ChromiumLike,
  type PageLike,
} from '../lib/capture-page.ts'

// A PNG whose header says its width and height, the rest is not read.
function png(width: number, height: number): Buffer {
  const header = Buffer.alloc(24)
  header.writeUInt32BE(width, 16)
  header.writeUInt32BE(height, 20)
  return header
}

// A page that writes down each call, and paints the bytes it is asked for.
function fakePage(calls: string[]): PageLike {
  return {
    setViewportSize: async (size) => {
      calls.push(`viewport ${JSON.stringify(size)}`)
    },
    goto: async (url) => {
      calls.push(`goto ${url}`)
    },
    waitForSelector: async (selector) => {
      calls.push(`wait ${selector}`)
    },
    waitForLoadState: async (state) => {
      calls.push(`load ${state}`)
    },
    evaluate: async (code) => {
      calls.push(`evaluate ${code}`)
    },
    screenshot: async (options) => {
      calls.push(`screenshot ${JSON.stringify(options)}`)
      return Buffer.from('story')
    },
  }
}

// A browser that writes down how it was launched and what page it opened.
function fakeChromium(calls: string[], page: PageLike): ChromiumLike {
  return {
    launch: async (options) => {
      calls.push(`launch LANG=${options.env.LANG} LC_ALL=${options.env.LC_ALL}`)
      const browser: BrowserLike = {
        newPage: async (pageOptionsGiven) => {
          calls.push(`newPage locale=${pageOptionsGiven.locale}`)
          return page
        },
        close: async () => {
          calls.push('close')
        },
      }
      return browser
    },
  }
}

describe('the browser that paints a story', () => {
  it('reads in Spanish, so its dates and hours come out as the photo has them', () => {
    assert.equal(pageOptions().locale, 'es-ES')
  })

  // Chromium takes the format of a date and an hour from the system's
  // locale, not from the page: a page in Spanish still shows 12/19/2026 and
  // 09:30 PM with LANG in English.
  it('runs with Spanish as the system locale, and keeps the rest of the environment', () => {
    const env = browserEnv({ PATH: '/usr/bin', LANG: 'C.UTF-8' })
    assert.equal(env.LANG, 'es_ES.UTF-8')
    assert.equal(env.LC_ALL, 'es_ES.UTF-8')
    assert.equal(env.PATH, '/usr/bin')
  })

  it('opens its page in Spanish, with the system in Spanish', async () => {
    const calls: string[] = []
    const { page, close } = await openBrowser(
      fakeChromium(calls, fakePage(calls)),
    )
    assert.ok(page)
    await close()
    assert.deepEqual(calls, [
      'launch LANG=es_ES.UTF-8 LC_ALL=es_ES.UTF-8',
      'newPage locale=es-ES',
      'close',
    ])
  })
})

describe('the capture of one story, from its photo', () => {
  const url =
    'http://localhost:6006/iframe.html?id=a--b&viewMode=story&globals=theme:light'

  it('sizes the window to the width of the photo and a height of 1 px, so the story has its own height', async () => {
    const calls: string[] = []
    const shot = await paintStory(fakePage(calls), url, png(390, 113))
    assert.equal(shot.toString(), 'story')
    assert.equal(calls[0], 'viewport {"width":390,"height":1}')
  })

  it('waits for the story to paint before the full-page screenshot', async () => {
    const calls: string[] = []
    await paintStory(fakePage(calls), url, png(1280, 10))
    assert.deepEqual(calls, [
      'viewport {"width":1280,"height":1}',
      `goto ${url}`,
      'wait .sb-show-main',
      'load networkidle',
      'evaluate document.fonts.ready',
      'screenshot {"fullPage":true}',
    ])
  })
})
