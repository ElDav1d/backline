import type { components } from '@/shared/api/schema'

type DealResponse = components['schemas']['DealResponse']
type ErrorResponse = components['schemas']['ErrorResponse']

export const tokenMock = 'token-of-the-email'

// The deal as whoever was chosen opens it, before accepting.
export const dealMock = {
  id: 1,
  state: 'chosen',
  organizer_accepted_at: '2026-12-10T10:00:00Z',
  supplier_accepted_at: null,
  reconfirm_by: null,
  reconfirm_until: null,
  reconfirmed_at: null,
  cancelled_at: null,
  delivery_time: null,
  pickup_time: null,
  changed_times: [],
  supplier_name: null,
  supplier_phone: null,
  organizer_phone: null,
  gig_sheet_link: null,
  piece_id: null,
  plan_b: null,
  actions: ['read_deal', 'accept_deal', 'decline_deal'],
  marked: null,
  terms: {
    piece: 'Pantalla de bajo',
    reply_piece: 'Pantalla de bajo',
    reply_specs: '4×10, a 8 Ω. Con ruedas.',
    price: '40.00',
    gig_date: '2026-12-19',
    venue: 'Venue A',
    city: 'City A',
    address: 'Street A, 1',
    organizer_name: 'Organizer A',
    payers: ['Band A', 'Band B'],
    share: '20.00',
    supplier_email: 'supplier-a@mail.test',
    vouched: false,
  },
} satisfies DealResponse

function gone(code: string, organizerName?: string) {
  return {
    code,
    deal_gone: {
      gig_date: '2026-12-19',
      venue: 'Venue A',
      city: 'City A',
      piece: 'pantalla de bajo',
      specs: '4×10, a 8 Ω. Con ruedas.',
      ...(organizerName === undefined ? {} : { organizer_name: organizerName }),
    },
  } satisfies ErrorResponse
}

export const withdrawnMock = gone('deal_choice_withdrawn')
export const expiredMock = gone('deal_expired')
export const declinedMock = gone('deal_declined', 'Organizer A')
