import type { components } from '@/shared/api/schema'

type DealResponse = components['schemas']['DealResponse']
type ErrorResponse = components['schemas']['ErrorResponse']
type GigSheetResponse = components['schemas']['GigSheetResponse']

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
  // The 17th ends at midnight in Madrid.
  reconfirm_by: '2026-12-17T23:00:00Z',
  reconfirm_until: '2026-12-17',
  delivery_time: '17:00:00',
  pickup_time: '00:30:00',
  actions: ['read_deal', 'reconfirm', 'cancel_deal'],
} satisfies DealResponse

export const reconfirmedMock = {
  ...toReconfirmMock,
  state: 'reconfirmed',
  reconfirmed_at: '2026-12-16T10:00:00Z',
  actions: ['read_deal', 'cancel_deal'],
} satisfies DealResponse

// Reconfirmed, and then whoever organizes changed the time of delivery: it is
// to be reconfirmed again, without a deadline.
export const toReconfirmAgainMock = {
  ...reconfirmedMock,
  state: 'times_set',
  delivery_time: '16:30:00',
  changed_times: ['delivery'],
  actions: ['read_deal', 'reconfirm', 'cancel_deal'],
} satisfies DealResponse

// The same, after a change of the time of pickup, to one o'clock.
export const pickupChangedMock = {
  ...toReconfirmAgainMock,
  delivery_time: '17:00:00',
  pickup_time: '01:00:00',
  changed_times: ['pickup'],
} satisfies DealResponse

// The same, after a change of both.
export const bothChangedMock = {
  ...toReconfirmAgainMock,
  delivery_time: '16:30:00',
  pickup_time: '01:00:00',
  changed_times: ['delivery', 'pickup'],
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
    plan_b: { band: 'Band A', venue: false, played_with: null },
    terms: { ...deal.terms, supplier_email: null },
  } satisfies DealResponse
}

// While the deal stands, whoever organizes sets the times and changes them.
function standingOfOrganizer(deal: DealResponse) {
  return {
    ...ofOrganizer(deal),
    actions: ['read_deal', 'set_final_times', 'cancel_deal'],
  } satisfies DealResponse
}

export const organizerClosedMock = standingOfOrganizer(closedMock)
export const organizerToReconfirmMock = standingOfOrganizer(toReconfirmMock)
export const organizerReconfirmedMock = standingOfOrganizer(reconfirmedMock)
export const organizerToReconfirmAgainMock =
  standingOfOrganizer(toReconfirmAgainMock)
export const organizerPickupChangedMock = standingOfOrganizer(pickupChangedMock)
export const organizerBothChangedMock = standingOfOrganizer(bothChangedMock)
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

// The day after the gig, to be marked by whoever rents the piece.
export const afterGigMock = {
  ...reconfirmedMock,
  state: 'after_gig',
  actions: ['read_deal', 'mark_outcome'],
} satisfies DealResponse

// The same, for a deal that was never reconfirmed.
export const afterGigUnconfirmedMock = {
  ...closedMock,
  state: 'after_gig',
  actions: ['read_deal', 'mark_outcome'],
} satisfies DealResponse

// Marked: the API tells whoever marked it what they marked, and when.
export const markedFulfilledMock = {
  ...afterGigMock,
  state: 'outcome_marked',
  actions: ['read_deal'],
  marked: {
    outcome: 'fulfilled',
    reasons: [],
    note: null,
    marked_at: '2026-12-20T10:00:00Z',
  },
} satisfies DealResponse

export const markedFailedMock = {
  ...markedFulfilledMock,
  marked: {
    outcome: 'failed',
    reasons: ['not_paid'],
    note: null,
    marked_at: '2026-12-20T10:00:00Z',
  },
} satisfies DealResponse

export const markedFailedManyMock = {
  ...markedFulfilledMock,
  marked: {
    outcome: 'failed',
    reasons: ['not_paid', 'not_on_time', 'other'],
    note: null,
    marked_at: '2026-12-20T10:00:00Z',
  },
} satisfies DealResponse

// Marked with «Otro motivo» first and another one after it.
export const markedFailedOtherFirstMock = {
  ...markedFulfilledMock,
  marked: {
    outcome: 'failed',
    reasons: ['other', 'not_paid'],
    note: null,
    marked_at: '2026-12-20T10:00:00Z',
  },
} satisfies DealResponse

export const markedFailedOnlyOtherMock = {
  ...markedFulfilledMock,
  marked: {
    outcome: 'failed',
    reasons: ['other'],
    note: null,
    marked_at: '2026-12-20T10:00:00Z',
  },
} satisfies DealResponse

export const markedFailedWithNoteMock = {
  ...markedFulfilledMock,
  marked: {
    outcome: 'failed',
    reasons: ['not_paid'],
    note: 'Me dieron 30 € en vez de 40.',
    marked_at: '2026-12-20T10:00:00Z',
  },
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

// The same, as whoever organizes reads them.
export const organizerAfterGigMock = {
  ...ofOrganizer(afterGigMock),
  actions: ['read_deal', 'mark_outcome'],
} satisfies DealResponse

export const organizerMarkedFulfilledMock = {
  ...ofOrganizer(markedFulfilledMock),
  actions: ['read_deal'],
} satisfies DealResponse

export const organizerMarkedFailedMock = {
  ...ofOrganizer(markedFailedMock),
  marked: {
    outcome: 'failed',
    reasons: ['piece_not_brought', 'arrived_late'],
    note: null,
    marked_at: '2026-12-20T10:00:00Z',
  },
} satisfies DealResponse

export const organizerMarkedFailedWithNoteMock = {
  ...ofOrganizer(markedFailedMock),
  marked: {
    outcome: 'failed',
    reasons: ['piece_not_brought', 'other'],
    note: 'Avisó una hora antes.',
    marked_at: '2026-12-20T10:00:00Z',
  },
} satisfies DealResponse

// The piece of the deals above in its gig sheet, once its deal was cancelled:
// nobody brings it.
export const uncoveredPieceMock = {
  id: 7,
  name: 'Pantalla de bajo',
  provided_by: null,
  band: null,
  specs: null,
  decisions: [],
  wanted: {
    id: 3,
    state: 'closed',
    deadline: '2026-12-12T22:59:00Z',
    replied: true,
    tense: false,
    deal_closed: false,
    plan_b: { provided_by: 'band', band: 1, played_with: null },
  },
  actions: ['set_who_provides', 'publish_wanted'],
} satisfies GigSheetResponse['pieces'][number]

export const gigSheetMock = {
  link: 'sheet-link-a',
  gig_date: '2026-12-19',
  venue: 'La sala',
  city: 'Vitoria-Gasteiz',
  address: null,
  contact_name: 'Ana',
  contact_phone: '611 111 111',
  soundcheck_time: null,
  gig_time: null,
  end_time: null,
  bands: [
    { id: 1, name: 'Band A' },
    { id: 2, name: 'Band B' },
  ],
  pieces: [uncoveredPieceMock],
  actions: ['read_gig_sheet', 'edit_gig_sheet', 'edit_piece'],
} satisfies GigSheetResponse
