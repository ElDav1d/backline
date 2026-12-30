import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type PieceResponse = components['schemas']['PieceResponse']

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

// A piece that is asked for, which only whoever organizes may cover.
export const askedPieceMock = {
  id: 1,
  name: 'Bass cabinet',
  provided_by: null,
  band: null,
  specs: '4×10, a 8 Ω',
  decisions: [],
  wanted: {
    id: 7,
    state: 'replied',
    deadline: '2026-12-12T22:59:00Z',
    replied: false,
    tense: false,
    deal_closed: false,
    plan_b: { provided_by: 'venue', band: null, played_with: null },
    plan_b_enters: false,
  },
  actions: ['set_who_provides'],
} satisfies PieceResponse

export const gigSheetMock = {
  link: linkMock,
  gig_date: '2026-12-19',
  venue: 'Venue A',
  city: 'City A',
  address: null,
  contact_name: null,
  contact_phone: null,
  soundcheck_time: null,
  gig_time: null,
  end_time: null,
  bands: [
    { id: 1, name: 'Band A' },
    { id: 2, name: 'Band B' },
  ],
  pieces: [askedPieceMock],
  actions: ['read_gig_sheet', 'edit_piece'],
} satisfies GigSheetResponse

// The sheet once the piece is covered by Band B and its wanted closed.
export const coveredSheetMock = {
  ...gigSheetMock,
  pieces: [
    {
      ...askedPieceMock,
      provided_by: 'band',
      band: 2,
      wanted: { ...askedPieceMock.wanted, state: 'closed' },
    },
  ],
} satisfies GigSheetResponse

export const repliesMock = (count: number) =>
  ({
    replies: Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      piece: 'Pantalla de bajo',
      specs: '4×10, a 8 Ω',
      price: '40.00',
      vouched: false,
    })),
    actions: ['read_wanted'],
    chosen: null,
    declined: [],
  }) satisfies components['schemas']['RepliesResponse']
