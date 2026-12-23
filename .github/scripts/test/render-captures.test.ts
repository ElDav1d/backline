import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { browserEnv, pageOptions, viewportOf } from '../lib/capture-page.ts'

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

  it('has the width of the photo, and no minimum height of its own', () => {
    assert.deepEqual(viewportOf(390), { width: 390, height: 1 })
    assert.deepEqual(viewportOf(1280), { width: 1280, height: 1 })
  })
})
