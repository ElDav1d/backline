// @vitest-environment node
// What Next.js runs on the server, from its own file, with a DSN made up that
// points to a server of this process: the SDK sends through Node's own `http`,
// which the network simulated with MSW does not see.

import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { text } from 'node:stream/consumers'
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'

const received: string[] = []
const sentry = createServer((sent, answer) => {
  void text(sent).then((body) => {
    received.push(body)
    answer.end('{}')
  })
})
let dsn = ''

beforeAll(async () => {
  await new Promise<void>((done) => sentry.listen(0, '127.0.0.1', done))
  const { port } = sentry.address() as AddressInfo
  dsn = `http://madeup@127.0.0.1:${String(port)}/1`
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
  received.length = 0
})
afterAll(() => {
  sentry.close()
})

// Starts the server of the web with `dsn` and fails a request of a gig sheet.
async function failARequestWith(dsn: string) {
  vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', dsn)
  vi.stubEnv('NEXT_RUNTIME', 'nodejs')
  // Whatever the machine says, the address of this process is not behind a
  // proxy.
  vi.stubEnv('no_proxy', '127.0.0.1')
  const { register, onRequestError } = await import('../../../instrumentation')
  await register()
  await onRequestError(
    new RangeError('boom'),
    { path: '/hojas/link-x7q', method: 'GET', headers: {} },
    {
      routerKind: 'App Router',
      routePath: '/hojas/[link]',
      routeType: 'render',
      revalidateReason: undefined,
    },
  )
}

test('without a DSN the server sends nothing', async () => {
  await failARequestWith('')

  expect(received).toEqual([])
})

test('with a DSN the errors of the server reach Sentry', async () => {
  await failARequestWith(dsn)

  await vi.waitFor(() => {
    expect(received).toHaveLength(1)
  })
  expect(received[0]).toContain('"type":"RangeError"')
})
