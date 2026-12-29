import { http, HttpResponse } from 'msw'
import { vi } from 'vitest'
import Page, { generateMetadata } from '../page'
import { server } from './setupTests'

interface Opened {
  // As it goes in the address.
  city?: string
  now: Date
}

export function openThePage({ city = 'vitoria-gasteiz', now }: Opened) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  return Page({ params: Promise.resolve({ city }) })
}

export function readTheMetadata({ city = 'vitoria-gasteiz', now }: Opened) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  return generateMetadata({ params: Promise.resolve({ city }) })
}

// The API finds nothing wanted in the city, and gives its key.
export function withNothingWanted(key: string) {
  server.use(
    http.get('http://api.test/board/:city', () =>
      HttpResponse.json({ key, wanted: [] }),
    ),
  )
}

// The API answers an error with its code.
export function withTheApiAnswering(status: number, code: string) {
  server.use(
    http.get('http://api.test/board/:city', () =>
      HttpResponse.json({ code }, { status }),
    ),
  )
}

// Notes in `asked` the city the API is asked for.
export function withTheCityAskedIn(asked: string[]) {
  server.use(
    http.get('http://api.test/board/:city', ({ params }) => {
      asked.push(String(params.city))
      return HttpResponse.json({ key: 'alicante-alacant', wanted: [] })
    }),
  )
}
