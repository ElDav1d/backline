import { http, HttpResponse } from 'msw'

// Sentry's address for the envelopes of the web's project, made up.
export const SENTRY_ENVELOPES = 'https://sentry.example.test/api/1/envelope/'

export const handlers = [
  http.post(SENTRY_ENVELOPES, () => HttpResponse.json({})),
]
