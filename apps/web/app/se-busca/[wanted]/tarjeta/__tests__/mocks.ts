import type { components } from '@/shared/api/schema'

// What the API answers about an open wanted to whoever has no session.
export const openWantedMock = {
  id: 7,
  piece: 'Pantalla de bajo',
  specs: '4×10, a 8 Ω. Con ruedas.',
  gig_date: '2026-12-19',
  venue: 'La sala',
  city: 'Vitoria-Gasteiz',
  deadline: '2026-12-12T22:59:00Z',
  actions: ['read_wanted', 'reply'],
} satisfies components['schemas']['WantedPageResponse']

// Today is 10 December 2026, before the deadline.
export const today = new Date('2026-12-10T12:00:00Z')

// Where the texts of the card are, in the pixels of its image, between the
// frame on its left and the one on its right. The piece, the city and the day
// start at the left edge of the frame and may go on until the right one.
const INSIDE = { from: 40, to: 1164 }
export const PIECE = { top: 130, bottom: 250, ...INSIDE }
export const CITY = { top: 275, bottom: 365, ...INSIDE }
export const DAY = { top: 385, bottom: 435, ...INSIDE }
// Where the logo is: 80 px high and 415 wide, from the left edge of the texts.
export const LOGO = { top: 480, bottom: 560, ...INSIDE }
// The top of its knob, which stands above the «n» and the «r» at its sides: an
// «o» of the letters would not reach there.
export const KNOB = { top: 482, bottom: 494, from: 125, to: 205 }
