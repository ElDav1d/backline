// @vitest-environment node

import './setupTests'
import { expect, it } from 'vitest'
import {
  envelopeFor,
  sendTheEnvelope,
  WEB_DSN,
  withSentryDown,
  withTheWebReportingTo,
  withWhatReachesSentryNotedIn,
} from './helpers'

it('forwards the envelope to the project of the web, with nothing of whoever sent it', async () => {
  withTheWebReportingTo(WEB_DSN)
  const received: Parameters<typeof withWhatReachesSentryNotedIn>[0] = []
  withWhatReachesSentryNotedIn(received)

  const response = await sendTheEnvelope(envelopeFor(WEB_DSN))

  expect(response.status).toBe(200)
  const [forwarded] = received
  expect(forwarded?.body).toBe(envelopeFor(WEB_DSN))
  expect(forwarded?.url).toContain('sentry_key=madeup')
  for (const header of ['cookie', 'x-forwarded-for', 'x-real-ip'])
    expect(forwarded?.headers.get(header)).toBeNull()
  expect(forwarded?.headers.get('user-agent')).not.toBe('a browser')
})

it.each([
  ['another project', envelopeFor('https://madeup@sentry.example.test/2')],
  ['another key', envelopeFor('https://other@sentry.example.test/1')],
  ['another host', envelopeFor('https://madeup@elsewhere.example.test/1')],
  ['no project', 'not an envelope'],
])('does not forward an envelope for %s', async (_, envelope) => {
  withTheWebReportingTo(WEB_DSN)
  const received: Parameters<typeof withWhatReachesSentryNotedIn>[0] = []
  withWhatReachesSentryNotedIn(received)

  const response = await sendTheEnvelope(envelope)

  expect(response.status).toBe(403)
  expect(received).toEqual([])
})

it('forwards nothing without a DSN', async () => {
  withTheWebReportingTo('')
  const received: Parameters<typeof withWhatReachesSentryNotedIn>[0] = []
  withWhatReachesSentryNotedIn(received)

  const response = await sendTheEnvelope(envelopeFor(WEB_DSN))

  expect(response.status).toBe(404)
  expect(received).toEqual([])
})

it('answers a bad gateway when Sentry does not answer', async () => {
  withTheWebReportingTo(WEB_DSN)
  withSentryDown()

  const response = await sendTheEnvelope(envelopeFor(WEB_DSN))

  expect(response.status).toBe(502)
})
