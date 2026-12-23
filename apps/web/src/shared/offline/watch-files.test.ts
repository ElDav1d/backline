import { afterEach, expect, it, vi } from 'vitest'
import { watchPagePayload, watchStaticFiles } from './watch-files'

afterEach(() => vi.unstubAllGlobals())

function stubObserver() {
  let deliver: (names: string[]) => void = () => {}
  vi.stubGlobal(
    'PerformanceObserver',
    class {
      constructor(callback: (list: { getEntries: () => unknown[] }) => void) {
        deliver = (names) => {
          callback({ getEntries: () => names.map((name) => ({ name })) })
        }
      }
      observe() {}
      disconnect() {}
    },
  )
  return (names: string[]) => {
    deliver(names)
  }
}

it('hands over the files that arrive after the page mounted, once each', () => {
  const arrive = stubObserver()
  const handed: string[][] = []
  watchStaticFiles((urls) => handed.push(urls))

  arrive(['https://web.test/_next/static/chunks/a.js', 'https://web.test/api'])
  arrive([
    'https://web.test/_next/static/chunks/a.js',
    'https://web.test/_next/static/media/font.woff2',
  ])

  expect(handed).toEqual([
    ['https://web.test/_next/static/chunks/a.js'],
    ['https://web.test/_next/static/media/font.woff2'],
  ])
})

it('hands over what is asked for of the page itself, once each', () => {
  const arrive = stubObserver()
  const handed: string[][] = []
  const page = new URL('https://web.test/hojas/abc')
  watchPagePayload(page, (urls) => handed.push(urls))

  arrive([
    'https://web.test/hojas/abc?_rsc=x1',
    'https://web.test/hojas/abc/dia?_rsc=x1',
    'https://web.test/hojas/abc',
  ])
  arrive(['https://web.test/hojas/abc?_rsc=x1'])

  expect(handed).toEqual([['https://web.test/hojas/abc?_rsc=x1']])
})
