// What Next.js runs in the browser, from its own file, with a DSN made up and
// the address of the web it sends to simulated.

import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'

const received: string[] = []
const server = setupServer(
  http.post('*/errores', async (sent) => {
    received.push(await sent.request.text())
    return HttpResponse.json({})
  }),
)

// The window of a test reports an error nobody listens to as a failure of the
// test.
const heard = () => undefined

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
  window.addEventListener('error', heard)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})
afterAll(() => {
  window.removeEventListener('error', heard)
  server.close()
})

// Opens the web with `dsn` and fails in it.
async function failInTheBrowserWith(dsn: string) {
  vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', dsn)
  await import('../../../instrumentation-client')
  window.dispatchEvent(
    new ErrorEvent('error', { error: new RangeError('boom') }),
  )
  await vi.dynamicImportSettled()
}

test('without a DSN the browser sends nothing', async () => {
  await failInTheBrowserWith('')

  expect(received).toEqual([])
})

test('with a DSN the errors of the browser reach the web', async () => {
  await failInTheBrowserWith('https://madeup@sentry.example.test/1')

  await vi.waitFor(() => {
    expect(received).toHaveLength(1)
  })
  expect(received[0]).toContain('"type":"RangeError"')
})
