import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type PieceResponse = components['schemas']['PieceResponse']

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

// A piece that is asked for, with replies, until the end of Monday the 14th at
// the venue, and with Band B as its plan B.
export const askedPieceMock = {
  id: 1,
  name: 'Pantalla de bajo',
  provided_by: null,
  band: null,
  specs: '4×10, a 8 Ω',
  decisions: [],
  wanted: {
    id: 7,
    state: 'replied',
    deadline: '2026-12-14T22:59:00Z',
    replied: true,
    tense: false,
    deal_closed: false,
    plan_b: { provided_by: 'band', band: 2, played_with: null },
    plan_b_enters: false,
  },
  actions: ['set_who_provides'],
} satisfies PieceResponse

// The gig is on 19 December 2026.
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
  actions: ['read_gig_sheet', 'edit_gig_sheet', 'edit_piece'],
} satisfies GigSheetResponse

// The same piece, whose plan B is the venue.
export const venueSheetMock = {
  ...gigSheetMock,
  pieces: [
    {
      ...askedPieceMock,
      wanted: {
        ...askedPieceMock.wanted,
        state: 'open',
        replied: false,
        plan_b: { provided_by: 'venue', band: null, played_with: null },
      },
    },
  ],
} satisfies GigSheetResponse

// The same piece, whose plan B is to play it with something else.
export const otherSheetMock = {
  ...gigSheetMock,
  pieces: [
    {
      ...askedPieceMock,
      wanted: {
        ...askedPieceMock.wanted,
        plan_b: {
          provided_by: null,
          band: null,
          played_with: 'Una pantalla prestada',
        },
      },
    },
  ],
} satisfies GigSheetResponse

// What the API gives whoever organizes a wanted that admits changes.
export const repliesMock = {
  replies: [],
  actions: ['read_replies', 'edit_wanted_deadline', 'close_wanted'],
  chosen: null,
  declined: [],
} satisfies components['schemas']['RepliesResponse']

export const closedSheetMock = {
  ...gigSheetMock,
  pieces: [
    {
      ...askedPieceMock,
      wanted: { ...askedPieceMock.wanted, state: 'closed' },
    },
  ],
} satisfies GigSheetResponse

// What the API answers when a wanted is changed.
export const editedMock = {
  id: 7,
  name: 'Pantalla de bajo',
  deadline: '2026-12-16T22:59:00Z',
  state: 'replied',
  actions: ['read_wanted', 'reply'],
} satisfies components['schemas']['WantedResponse']
