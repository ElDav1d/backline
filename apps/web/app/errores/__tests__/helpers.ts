import { server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { vi } from 'vitest'
import { POST } from '../route'
import { SENTRY_ENVELOPES } from './handlers'

export const WEB_DSN = 'https://madeup@sentry.example.test/1'

export function withTheWebReportingTo(dsn: string) {
  vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', dsn)
}

// An envelope of an error, as the SDK of the browser writes it for `dsn`.
export function envelopeFor(dsn: string): string {
  return `${JSON.stringify({ dsn })}\n{"type":"event"}\n{"level":"error"}`
}

// What the browser of someone with a session sends the web.
export function sendTheEnvelope(envelope: string) {
  return POST(
    new Request('http://web.test/errores', {
      method: 'POST',
      headers: {
        cookie: 'session=session-token-9f3b',
        'x-forwarded-for': '203.0.113.7',
        'x-real-ip': '203.0.113.7',
        'user-agent': 'a browser',
      },
      body: envelope,
    }),
  )
}

// Notes in `received` what reaches Sentry.
export function withWhatReachesSentryNotedIn(
  received: { url: string; headers: Headers; body: string }[],
) {
  server.use(
    http.post(SENTRY_ENVELOPES, async ({ request }) => {
      received.push({
        url: request.url,
        headers: request.headers,
        body: await request.text(),
      })
      return HttpResponse.json({})
    }),
  )
}

export function withSentryDown() {
  server.use(http.post(SENTRY_ENVELOPES, () => HttpResponse.error()))
}
