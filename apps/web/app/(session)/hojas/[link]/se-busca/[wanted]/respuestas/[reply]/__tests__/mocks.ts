import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type PieceResponse = components['schemas']['PieceResponse']
type RepliesResponse = components['schemas']['RepliesResponse']
type ReplyResponse = components['schemas']['ReplyResponse']

// A reply as the API gives it, with an address it never gives: the page must not
// show it even if it arrived.
function leaking(reply: ReplyResponse, email: string) {
  return { ...reply, email }
}

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

// A piece that is asked for, with two replies. Its deadline is the end of
// Saturday the 12th at the venue.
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
    deadline: '2026-12-12T22:59:00Z',
    replied: true,
    tense: false,
    deal_closed: false,
    plan_b: { provided_by: 'band', band: 2, played_with: null },
  },
  actions: ['set_who_provides'],
} satisfies PieceResponse

// Another piece of the sheet, asked for before the one of these tests.
export const otherAskedPieceMock = {
  ...askedPieceMock,
  id: 2,
  name: 'Base de batería',
  wanted: {
    ...askedPieceMock.wanted,
    id: 8,
    deadline: '2026-12-10T22:59:00Z',
  },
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
  actions: ['read_gig_sheet', 'edit_gig_sheet', 'edit_piece'],
} satisfies GigSheetResponse

// The same piece once its deadline passed with no deal. Whoever organizes may
// ask again.
export const expiredSheetMock = {
  ...gigSheetMock,
  pieces: [
    {
      ...askedPieceMock,
      wanted: { ...askedPieceMock.wanted, state: 'expired' },
      actions: ['set_who_provides', 'publish_wanted'],
    },
  ],
} satisfies GigSheetResponse

export const expiredWithoutRepliesSheetMock = {
  ...gigSheetMock,
  pieces: [
    {
      ...askedPieceMock,
      wanted: { ...askedPieceMock.wanted, state: 'expired', replied: false },
      actions: ['set_who_provides', 'publish_wanted'],
    },
  ],
} satisfies GigSheetResponse

// What the API gives whoever organizes.
export const repliesMock = {
  replies: [
    leaking(
      {
        id: 1,
        piece: 'Pantalla de bajo 4×10, a 8 Ω',
        specs: '4×10, a 8 Ω. Con ruedas.',
        price: '40.00',
        vouched: true,
      },
      'replier-one@mail.test',
    ),
    leaking(
      {
        id: 2,
        piece: 'Pantalla de bajo 1×15, a 4 Ω',
        specs: '1×15, a 4 Ω.',
        price: '30.50',
        vouched: false,
      },
      'replier-two@mail.test',
    ),
  ],
  actions: ['read_replies', 'close_wanted'],
  chosen: null,
  declined: [],
} satisfies RepliesResponse

export const noRepliesMock = {
  replies: [],
  actions: ['read_replies', 'close_wanted'],
  chosen: null,
  declined: [],
} satisfies RepliesResponse

// Once the deadline passed, the replies are read and nothing else.
export const expiredRepliesMock = {
  ...repliesMock,
  actions: ['read_replies'],
  chosen: null,
  declined: [],
} satisfies RepliesResponse

export const expiredNoRepliesMock = {
  replies: [],
  actions: ['read_replies'],
  chosen: null,
  declined: [],
} satisfies RepliesResponse

// The sheet with whom to call, which whoever rents the piece will see.
export const contactSheetMock = {
  ...gigSheetMock,
  contact_name: 'Person A',
  contact_phone: '611 111 111',
} satisfies GigSheetResponse

// Whoever organizes may choose any of them.
export const choosableRepliesMock = {
  ...repliesMock,
  actions: ['read_replies', 'choose_reply', 'withdraw_choice', 'close_wanted'],
} satisfies RepliesResponse

// The first one is chosen, and its author has not accepted yet.
export const chosenRepliesMock = {
  ...choosableRepliesMock,
  chosen: 1,
} satisfies RepliesResponse

// Whoever was chosen said they cannot bring it.
export const declinedRepliesMock = {
  ...choosableRepliesMock,
  declined: [1],
} satisfies RepliesResponse

export const sessionMock = { email: 'organizer@mail.test' }
