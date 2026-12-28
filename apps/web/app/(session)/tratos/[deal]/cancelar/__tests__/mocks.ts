import type { components } from '@/shared/api/schema'

type DealResponse = components['schemas']['DealResponse']

// The closed deal, as whoever rents the piece reads it.
export const dealMock = {
  id: 1,
  state: 'closed',
  organizer_accepted_at: '2026-12-10T10:00:00Z',
  supplier_accepted_at: '2026-12-10T11:00:00Z',
  reconfirm_by: null,
  reconfirm_until: null,
  reconfirmed_at: null,
  cancelled_at: null,
  cancelled_by: null,
  delivery_time: null,
  pickup_time: null,
  changed_times: [],
  supplier_name: 'Supplier A',
  supplier_phone: '622 222 222',
  organizer_phone: '611 111 111',
  gig_sheet_link: null,
  piece_id: null,
  plan_b: null,
  actions: ['read_deal', 'cancel_deal'],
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
    supplier_email: 'supplier-a@mail.test',
    vouched: false,
  },
} satisfies DealResponse

// The same, as whoever organizes reads it.
export const organizerDealMock = {
  ...dealMock,
  gig_sheet_link: 'sheet-link-a',
  piece_id: 7,
  plan_b: {
    band: null,
    venue: false,
    played_with: 'la pantalla que hay en la sala',
  },
  terms: { ...dealMock.terms, supplier_email: null },
} satisfies DealResponse

export const cancelledMock = {
  ...dealMock,
  state: 'cancelled',
  cancelled_at: '2026-12-15T10:00:00Z',
  cancelled_by: 'supplier',
  actions: ['read_deal'],
} satisfies DealResponse
