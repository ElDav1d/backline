import { http, HttpResponse } from 'msw'
import { vi } from 'vitest'
import Page, { generateMetadata } from '../page'
import { server } from './setupTests'

const params = Promise.resolve({ wanted: '7' })

// Opens the page of wanted 7 at `now`.
export async function openThePage(now: Date) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  return Page({ params })
}

export function readTheMetadata(now: Date) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  return generateMetadata({ params })
}

// The API says the wanted no longer admits replies, and why.
export function withTheWantedClosed(code: string) {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json({ code }, { status: 403 }),
    ),
  )
}

// The API answers a wanted with nothing but the piece, the day and the
// deadline.
export function withNothingButThePiece() {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json({
        id: 7,
        piece: 'Combo',
        gig_date: '2026-12-19',
        deadline: '2026-12-12T22:59:00Z',
        actions: ['read_wanted', 'reply'],
      }),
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
