import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type ErrorResponse = components['schemas']['ErrorResponse']

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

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
  end_time: null,
  bands: [
    { id: 1, name: 'Band A' },
    { id: 2, name: 'Band B' },
  ],
  pieces: [],
  actions: ['read_gig_sheet'],
} satisfies GigSheetResponse

export const notSignedInMock = {
  code: 'not_signed_in',
} satisfies ErrorResponse
