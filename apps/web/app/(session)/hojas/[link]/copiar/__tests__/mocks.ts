import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type ErrorResponse = components['schemas']['ErrorResponse']

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

export const copyLinkMock = 'YmF6cXV4YmF6cXV4YmF6cXV4YmF6cXV4YmF6cXV4YmF6'

// The gig sheet that is copied, as whoever organizes it reads it.
export const gigSheetMock = {
  link: linkMock,
  gig_date: '2026-12-19',
  venue: 'Venue A',
  city: 'City A',
  address: 'Calle Mayor, 12',
  contact_name: 'Contact A',
  contact_phone: '600000000',
  soundcheck_time: '17:00:00',
  gig_time: '21:30:00',
  end_time: '23:00:00',
  bands: [
    { id: 1, name: 'Band A' },
    { id: 2, name: 'Band B' },
  ],
  pieces: [],
  actions: ['read_gig_sheet', 'copy_gig_sheet'],
} satisfies GigSheetResponse

// The same sheet, as whoever only has its link reads it.
export const gigSheetOfAnotherMock = {
  ...gigSheetMock,
  actions: ['read_gig_sheet'],
} satisfies GigSheetResponse

export const copyMock = {
  ...gigSheetMock,
  link: copyLinkMock,
  gig_date: '2026-12-26',
  venue: 'Venue B',
  city: 'City B',
  address: null,
  contact_name: null,
  contact_phone: null,
  soundcheck_time: null,
  gig_time: null,
  end_time: null,
} satisfies GigSheetResponse

export const notAllowedMock = {
  code: 'not_allowed',
} satisfies ErrorResponse
