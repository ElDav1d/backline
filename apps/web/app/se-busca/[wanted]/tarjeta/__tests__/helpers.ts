import { server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { vi } from 'vitest'
import { GET } from '../route'
import { openWantedMock } from './mocks'

// Asks for the card of wanted `wanted` at `now`.
export async function askForTheCard(wanted: string, now: Date) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  return GET(new Request(`http://web.test/se-busca/${wanted}/tarjeta`), {
    params: Promise.resolve({ wanted }),
  })
}

// The API answers an open wanted whose piece is `piece` and whose city is
// `city`.
export function withTheWanted(piece: string, city: string | null) {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json({ ...openWantedMock, piece, city }),
    ),
  )
}

// The API says the wanted no longer admits replies.
export function withTheWantedClosed(code: string) {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json({ code }, { status: 403 }),
    ),
  )
}

// The API says there is no such wanted.
export function withNoWanted() {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json({ code: 'wanted_not_found' }, { status: 404 }),
    ),
  )
}
