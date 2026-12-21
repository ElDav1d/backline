import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type PieceResponse = components['schemas']['PieceResponse']

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

export const bassCabinetMock = {
  id: 1,
  name: 'Bass cabinet',
  provided_by: null,
  band: null,
  specs: '4×10, a 8 Ω',
  decisions: [],
  wanted: null,
  actions: ['set_who_provides', 'publish_wanted'],
} satisfies PieceResponse

// A sheet of an organizer, with a piece nobody provides. The gig is on
// 19 December 2026.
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
  pieces: [bassCabinetMock],
  actions: ['read_gig_sheet', 'edit_piece'],
} satisfies GigSheetResponse

// What the API answers when a wanted is published.
export const publishedMock = {
  id: 7,
  name: 'Bass cabinet',
  deadline: '2026-12-12T22:59:00Z',
  state: 'open',
  actions: ['read_wanted', 'reply'],
} satisfies components['schemas']['WantedResponse']
