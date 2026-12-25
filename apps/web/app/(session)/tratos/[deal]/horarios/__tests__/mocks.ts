import type { components } from '@/shared/api/schema'

type DealResponse = components['schemas']['DealResponse']

// The deal as whoever organizes reads it, closed and with no times set.
export const closedMock = {
  id: 1,
  state: 'closed',
  organizer_accepted_at: '2026-12-10T10:00:00Z',
  supplier_accepted_at: '2026-12-10T11:00:00Z',
  reconfirm_by: null,
  reconfirm_until: null,
  reconfirmed_at: null,
  cancelled_at: null,
  delivery_time: null,
  pickup_time: null,
  changed_times: [],
  supplier_name: 'Juan',
  supplier_phone: '622 222 222',
  organizer_phone: '611 111 111',
  gig_sheet_link: 'sheet-link-a',
  piece_id: 7,
  plan_b: {
    band: null,
    venue: false,
    played_with: 'la pantalla que hay en la sala',
  },
  actions: ['read_deal', 'set_final_times', 'cancel_deal'],
  marked: null,
  terms: {
    piece: 'Pantalla de bajo',
    reply_piece: 'Pantalla de bajo',
    reply_specs: '4×10, a 8 Ω. Con ruedas.',
    price: '40.00',
    gig_date: '2026-12-19',
    venue: 'La sala',
    city: 'Vitoria-Gasteiz',
    address: 'Calle Mayor, 12',
    organizer_name: 'Ana',
    payers: ['Band A', 'Band B'],
    share: '20.00',
    supplier_email: null,
    vouched: false,
  },
} satisfies DealResponse

// With the times set, before whoever rents the piece reconfirmed them.
export const toReconfirmMock = {
  ...closedMock,
  state: 'times_set',
  reconfirm_by: '2026-12-17T23:00:00Z',
  reconfirm_until: '2026-12-17',
  delivery_time: '17:00:00',
  pickup_time: '00:30:00',
} satisfies DealResponse

// Reconfirmed: its times change without the last day.
export const reconfirmedMock = {
  ...toReconfirmMock,
  state: 'reconfirmed',
  reconfirmed_at: '2026-12-16T10:00:00Z',
} satisfies DealResponse
