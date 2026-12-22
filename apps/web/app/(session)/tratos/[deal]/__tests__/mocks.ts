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
  reconfirmed_at: null,
  cancelled_at: null,
  supplier_name: null,
  supplier_phone: null,
  organizer_phone: null,
  gig_sheet_link: null,
  piece_id: null,
  actions: ['read_deal', 'accept_deal', 'decline_deal'],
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

const closedTerms = {
  ...dealMock.terms,
  piece: 'Pantalla de bajo',
  venue: 'La sala',
  city: 'Vitoria-Gasteiz',
  address: 'Calle Mayor, 12',
  organizer_name: 'Ana',
}

// The deal once it is closed, as whoever rents the piece reads it, with no
// times set.
export const closedMock = {
  ...dealMock,
  state: 'closed',
  supplier_accepted_at: '2026-12-10T11:00:00Z',
  supplier_name: 'Juan',
  supplier_phone: '622 222 222',
  organizer_phone: '611 111 111',
  actions: ['read_deal', 'cancel_deal'],
  terms: closedTerms,
} satisfies DealResponse

export const toReconfirmMock = {
  ...closedMock,
  state: 'times_set',
  reconfirm_by: '2026-12-17T10:00:00Z',
  actions: ['read_deal', 'reconfirm', 'cancel_deal'],
} satisfies DealResponse

export const reconfirmedMock = {
  ...toReconfirmMock,
  state: 'reconfirmed',
  reconfirmed_at: '2026-12-16T10:00:00Z',
  actions: ['read_deal', 'cancel_deal'],
} satisfies DealResponse

export const notReconfirmedMock = {
  ...toReconfirmMock,
  state: 'cancelled',
  actions: ['read_deal'],
} satisfies DealResponse

// The same deals as whoever organizes reads them: they are the ones given the
// link of the gig sheet and the piece.
function ofOrganizer(deal: DealResponse) {
  return {
    ...deal,
    gig_sheet_link: 'sheet-link-a',
    piece_id: 7,
    terms: { ...deal.terms, supplier_email: null },
  } satisfies DealResponse
}

export const organizerClosedMock = ofOrganizer(closedMock)
export const organizerToReconfirmMock = ofOrganizer(toReconfirmMock)
export const organizerReconfirmedMock = ofOrganizer(reconfirmedMock)
export const organizerNotReconfirmedMock = {
  ...ofOrganizer(notReconfirmedMock),
  actions: ['read_deal', 'publish_wanted'],
} satisfies DealResponse

// The organizer's deal cancelled, when the API no longer lets publish another.
export const organizerCancelledWithoutMarginMock =
  ofOrganizer(notReconfirmedMock)

// The day of the gig and the day after, for a deal that was reconfirmed.
export const gigDayMock = {
  ...reconfirmedMock,
  state: 'gig_day',
} satisfies DealResponse

export const afterGigMock = {
  ...reconfirmedMock,
  state: 'after_gig',
} satisfies DealResponse

// Cancelled by one of its parties: the API says when, and not who.
export const cancelledMock = {
  ...reconfirmedMock,
  state: 'cancelled',
  cancelled_at: '2026-12-17T09:00:00Z',
  actions: ['read_deal'],
} satisfies DealResponse

export const organizerCancelledMock = {
  ...ofOrganizer(cancelledMock),
  actions: ['read_deal', 'publish_wanted'],
} satisfies DealResponse
