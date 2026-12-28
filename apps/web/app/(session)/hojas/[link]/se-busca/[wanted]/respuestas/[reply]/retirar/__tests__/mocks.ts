import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type RepliesResponse = components['schemas']['RepliesResponse']

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

export const gigSheetMock = {
  link: linkMock,
  gig_date: '2026-12-19',
  venue: 'Venue A',
  city: 'City A',
  address: null,
  contact_name: 'Person A',
  contact_phone: '611 111 111',
  soundcheck_time: null,
  gig_time: null,
  end_time: null,
  bands: [{ id: 1, name: 'Band A' }],
  pieces: [
    {
      id: 1,
      name: 'Pantalla de bajo',
      provided_by: null,
      band: null,
      specs: '4×10, a 8 Ω',
      decisions: [],
      wanted: {
        id: 7,
        state: 'chosen',
        deadline: '2026-12-12T22:59:00Z',
        replied: true,
        tense: false,
        deal_closed: false,
        plan_b: { provided_by: 'band', band: 1, played_with: null },
        plan_b_enters: false,
      },
      actions: ['set_who_provides'],
    },
  ],
  actions: ['read_gig_sheet', 'edit_gig_sheet', 'edit_piece'],
} satisfies GigSheetResponse

// The first reply is chosen, and its author has not accepted yet.
export const chosenRepliesMock = {
  replies: [
    {
      id: 1,
      piece: 'Pantalla de bajo 4×10, a 8 Ω',
      specs: '4×10, a 8 Ω. Con ruedas.',
      price: '40.00',
      vouched: true,
    },
  ],
  actions: ['read_replies', 'choose_reply', 'withdraw_choice', 'close_wanted'],
  chosen: 1,
  declined: [],
} satisfies RepliesResponse
