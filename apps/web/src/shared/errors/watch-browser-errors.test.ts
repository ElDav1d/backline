// What the browser sends to Sentry, with a DSN made up and a transport that
// sends nothing: everything that would have left is read back.

import { getClient, addBreadcrumb, setExtra, setUser } from '@sentry/browser'
import { afterEach, expect, test, vi } from 'vitest'
import { watchBrowserErrors } from './watch-browser-errors'

const DSN = 'https://madeup@sentry.example.test/1'
const COMMIT = '0123456789abcdef0123456789abcdef01234567'

const EMAIL = 'ana@example.test'
const PHONE = '600123123'
const NAME = 'Ana Belmonte'
const ADDRESS = '203.0.113.7'
const TOKEN = 'session-token-9f3b'
const LINK = 'link-of-the-sheet-x7q'
const PERSONAL = [EMAIL, PHONE, NAME, ADDRESS, TOKEN, LINK]

let stop = () => {}
afterEach(() => {
  stop()
})

// Where the SDK was told to send, once it loaded.
let sentTo: string | undefined

function watch(): string[] {
  const sent: string[] = []
  stop = watchBrowserErrors({
    dsn: DSN,
    release: COMMIT,
    transport: ({ url }) => {
      sentTo = url
      return {
        send: (envelope) => {
          sent.push(JSON.stringify(envelope))
          return Promise.resolve({})
        },
        flush: () => Promise.resolve(true),
      }
    },
  })
  return sent
}

function fail(error: unknown) {
  window.dispatchEvent(new ErrorEvent('error', { error }))
}

test('the errors of the browser are sent without personal data', async () => {
  window.history.pushState(null, '', `/hojas/${LINK}?token=${TOKEN}`)
  const sent = watch()

  // Before the SDK has loaded.
  fail(
    new TypeError(`${NAME} ${PHONE} ${ADDRESS}`, { cause: new Error(EMAIL) }),
  )

  await vi.waitFor(() => {
    expect(sent).toHaveLength(1)
  })

  // Once loaded, with what the page did and what the SDK was told.
  setUser({ email: EMAIL, username: NAME, ip_address: ADDRESS })
  setExtra('phone', PHONE)
  addBreadcrumb({ category: 'console', message: `${NAME} ${EMAIL}` })
  addBreadcrumb({ category: 'ui.click', message: `button[title="${NAME}"]` })
  window.history.pushState(null, '', `/hojas/${LINK}/dia#${TOKEN}`)
  const rejection = new Event('unhandledrejection')
  Object.assign(rejection, { reason: { email: EMAIL, phone: PHONE } })
  window.dispatchEvent(rejection)

  await vi.waitFor(() => {
    expect(sent).toHaveLength(2)
  })
  // Through the web's own domain.
  expect(sentTo).toBe('/errores')
  const [first = '', second = ''] = sent
  for (const report of sent) {
    expect(report).toContain(`"release":"${COMMIT}"`)
    expect(report).toContain('"infer_ip":"never"')
    for (const data of PERSONAL) expect(report).not.toContain(data)
  }
  expect(first).toContain('"type":"TypeError"')
  expect(first).toContain('/hojas/[link]"')
  expect(first).toContain('watch-browser-errors.test.ts')
  expect(second).toContain('/hojas/[link]/dia"')
  expect(second).toContain('"category":"navigation"')
  // No tracing nor recording of the session.
  expect(sent.join()).not.toMatch(/"type":"(transaction|session|replay_event)"/)
  expect(getClient()?.getOptions().tracesSampleRate).toBeUndefined()
})
