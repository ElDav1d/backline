// @vitest-environment node
// What the server of the web sends to Sentry, with a DSN made up and a
// transport that sends nothing: everything that would have left is read back.

import { addBreadcrumb, setExtra, setUser } from '@sentry/node'
import { expect, test } from 'vitest'
import { reportServerError, startServerSentry } from './server-sentry'

const COMMIT = '0123456789abcdef0123456789abcdef01234567'

const EMAIL = 'ana@example.test'
const PHONE = '600123123'
const NAME = 'Ana Belmonte'
const ADDRESS = '203.0.113.7'
const TOKEN = 'session-token-9f3b'
const LINK = 'link-of-the-sheet-x7q'
const PERSONAL = [EMAIL, PHONE, NAME, ADDRESS, TOKEN, LINK]

test('the errors of the server are sent without personal data', async () => {
  const sent: string[] = []
  startServerSentry({
    dsn: 'https://madeup@sentry.example.test/1',
    release: COMMIT,
    transport: () => ({
      send: (envelope) => {
        sent.push(JSON.stringify(envelope))
        return Promise.resolve({})
      },
      flush: () => Promise.resolve(true),
    }),
  })
  setUser({ email: EMAIL, username: NAME, ip_address: ADDRESS })
  setExtra('cookie', `session=${TOKEN}`)
  addBreadcrumb({
    category: 'fetch',
    data: { url: `/api/gig-sheets/${LINK}?token=${TOKEN}`, body: PHONE },
  })

  await reportServerError(
    new RangeError(`${NAME} ${EMAIL} ${PHONE}`, { cause: new Error(LINK) }),
    'GET',
    '/hojas/[link]',
  )

  expect(sent).toHaveLength(1)
  const [report = ''] = sent
  expect(report).toContain(`"release":"${COMMIT}"`)
  expect(report).toContain('"type":"RangeError"')
  expect(report).toContain('"url":"/hojas/[link]"')
  expect(report).toContain('"url":"/api/gig-sheets/[link]"')
  expect(report).toContain('server-sentry.test.ts')
  for (const data of PERSONAL) expect(report).not.toContain(data)
  expect(report).not.toContain('"type":"transaction"')
})
