"""The deal between the lineup and whoever rents them a piece, and the state
it is in at each moment."""

from collections.abc import Iterable
from dataclasses import dataclass, replace
from datetime import date, datetime, time, timedelta
from decimal import ROUND_HALF_UP, Decimal
from enum import StrEnum
from zoneinfo import ZoneInfo

from app.domain.permissions import State, Who
from app.domain.refusal import Refused


class FinalTime(StrEnum):
    """The two final times of a deal, at the venue."""

    DELIVERY = "delivery"
    PICKUP = "pickup"


class Outcome(StrEnum):
    FULFILLED = "fulfilled"
    FAILED = "failed"


class Reason(StrEnum):
    """Why a party says the other one failed. The list is closed and there is
    one for each party (question 193 of the plan)."""

    # Whoever rents the piece, about the lineup.
    NOT_PAID = "not_paid"
    PIECE_RETURNED_DAMAGED = "piece_returned_damaged"
    NOT_ON_TIME = "not_on_time"
    # Whoever organizes, about whoever rents the piece.
    PIECE_NOT_BROUGHT = "piece_not_brought"
    ARRIVED_LATE = "arrived_late"
    PIECE_NOT_AS_DESCRIBED = "piece_not_as_described"
    PIECE_NOT_WORKING = "piece_not_working"
    # Of both.
    OTHER = "other"


REASONS = {
    Who.SUPPLIER: frozenset(
        {
            Reason.NOT_PAID,
            Reason.PIECE_RETURNED_DAMAGED,
            Reason.NOT_ON_TIME,
            Reason.OTHER,
        }
    ),
    Who.ORGANIZER: frozenset(
        {
            Reason.PIECE_NOT_BROUGHT,
            Reason.ARRIVED_LATE,
            Reason.PIECE_NOT_AS_DESCRIBED,
            Reason.PIECE_NOT_WORKING,
            Reason.OTHER,
        }
    ),
}


@dataclass(frozen=True)
class Marking:
    """What one party says of the other: the outcome and, if it failed, the
    reasons and what they wrote."""

    outcome: Outcome
    reasons: tuple[Reason, ...] = ()
    note: str | None = None


@dataclass(frozen=True)
class MarkedOutcome:
    """What one party said of the other once the gig was played, and when.
    `marked_at` is missing in what was marked before it was kept."""

    outcome: Outcome
    reasons: tuple[Reason, ...]
    note: str | None
    marked_at: datetime | None


@dataclass(frozen=True)
class Deal:
    id: int
    wanted_id: int
    reply_id: int
    # Whose it is, with the organizer of the gig sheet: the author of the
    # chosen reply.
    reply_author: str
    withdrawn_at: datetime | None
    organizer_accepted_at: datetime | None
    supplier_accepted_at: datetime | None
    reconfirm_by: datetime | None
    reconfirmed_at: datetime | None
    cancelled_at: datetime | None
    # What each party says of the other after the gig.
    organizer_outcome: Outcome | None
    supplier_outcome: Outcome | None
    # When the chosen replier said they cannot bring the piece. Its choice
    # stops holding then too: `withdrawn_at` has the same time.
    declined_at: datetime | None = None
    # Whom to call of whoever rents the piece, as they wrote it on accepting.
    supplier_name: str | None = None
    supplier_phone: str | None = None
    # The final times, at the venue, which whoever organizes sets with
    # `reconfirm_by`.
    delivery_time: time | None = None
    pickup_time: time | None = None
    # The times whoever rents the piece reconfirmed, as they were when they
    # did. They tell a deal never reconfirmed from one whose times changed
    # after it was reconfirmed (question 186 of the plan).
    reconfirmed_delivery_time: time | None = None
    reconfirmed_pickup_time: time | None = None
    # When each party marked the outcome, and, if they said it failed, why: the
    # reasons they ticked and what they wrote. Neither is read by the other
    # party nor by anyone else.
    organizer_outcome_at: datetime | None = None
    supplier_outcome_at: datetime | None = None
    organizer_outcome_reasons: list[Reason] | None = None
    supplier_outcome_reasons: list[Reason] | None = None
    organizer_outcome_note: str | None = None
    supplier_outcome_note: str | None = None

    @property
    def closed(self) -> bool:
        """Accepted by both parties. A deal whose choice was withdrawn is never
        closed."""
        return (
            self.withdrawn_at is None
            and self.organizer_accepted_at is not None
            and self.supplier_accepted_at is not None
        )


def deal_state(
    deal: Deal,
    *,
    deadline: datetime,
    gig_date: date,
    zone: ZoneInfo,
    now: datetime,
    asked_by: Who,
) -> State:
    """The state of the deal for `asked_by`: it is `outcome_marked` only for
    the party that marked it.

    `deadline` is the one of its wanted. `gig_date` is the date at the venue,
    and `zone` the venue's time zone, in which `now` is compared with it.
    """
    if not deal.closed:
        if deal.declined_at is not None:
            return State.DECLINED
        if deal.withdrawn_at is not None:
            return State.CHOICE_WITHDRAWN
        return State.EXPIRED if now >= deadline else State.CHOSEN
    if is_cancelled(deal, now):
        return State.CANCELLED
    today = now.astimezone(zone).date()
    if today > gig_date:
        return State.OUTCOME_MARKED if _marked_by(deal, asked_by) else State.AFTER_GIG
    # A reconfirmation pending keeps it in `times_set` up to the day of the
    # gig included (questions 186 and 197 of the plan).
    if _reconfirmation_pending(deal):
        return State.TIMES_SET
    if today == gig_date:
        return State.GIG_DAY
    if deal.reconfirmed_at is not None:
        return State.RECONFIRMED
    return State.CLOSED


def is_cancelled(deal: Deal, now: datetime) -> bool:
    """Cancelled by one of its parties, or never reconfirmed by its deadline."""
    return deal.cancelled_at is not None or _not_reconfirmed_in_time(deal, now)


def covers_piece(deal: Deal, now: datetime) -> bool:
    """Whether whoever rents the piece brings it: its deal is closed and not
    cancelled, nor for not being reconfirmed in time. A cancelled deal leaves
    the piece uncovered again."""
    return deal.closed and not is_cancelled(deal, now)


def _reconfirmation_pending(deal: Deal) -> bool:
    """With final times that whoever rents the piece has not reconfirmed:
    never, or not since a time changed."""
    if deal.reconfirm_by is None:
        return False
    return deal.reconfirmed_at is None or bool(changed_times(deal))


def _not_reconfirmed_in_time(deal: Deal, now: datetime) -> bool:
    """Never reconfirmed by its deadline. A deal reconfirmed once whose times
    changed afterwards has no deadline: it is never cancelled for it
    (question 186 of the plan)."""
    return (
        deal.reconfirm_by is not None
        and deal.reconfirmed_at is None
        and now >= deal.reconfirm_by
    )


def changed_times(deal: Deal) -> list[FinalTime]:
    """The times that changed since whoever rents the piece reconfirmed them,
    which they have to reconfirm again. None if they never reconfirmed."""
    if deal.reconfirmed_at is None:
        return []
    changed = []
    if deal.delivery_time != deal.reconfirmed_delivery_time:
        changed.append(FinalTime.DELIVERY)
    if deal.pickup_time != deal.reconfirmed_pickup_time:
        changed.append(FinalTime.PICKUP)
    return changed


@dataclass(frozen=True)
class TimesBefore:
    """What each time that changed was when whoever rents the piece reconfirmed
    it. `None` in the one that is as it was."""

    delivery: time | None
    pickup: time | None


def change_to_tell(deal: Deal, delivery: time, pickup: time) -> TimesBefore | None:
    """What the email of a change says each time was, when setting `delivery`
    and `pickup` changes the times there are and leaves them other than the
    ones that were reconfirmed. `None` if there is no such change to tell."""
    if (delivery, pickup) == (deal.delivery_time, deal.pickup_time):
        return None
    # The two are kept at once: a deal reconfirmed before it kept them has none.
    if deal.reconfirmed_delivery_time is None:
        return None
    changed = changed_times(replace(deal, delivery_time=delivery, pickup_time=pickup))
    if not changed:
        return None
    return TimesBefore(
        delivery=(
            deal.reconfirmed_delivery_time if FinalTime.DELIVERY in changed else None
        ),
        pickup=deal.reconfirmed_pickup_time if FinalTime.PICKUP in changed else None,
    )


def check_times_seen(deal: Deal, delivery: time, pickup: time) -> None:
    """Refuses to reconfirm times other than the ones whoever rents the piece
    had in front of them: they changed since they read the deal."""
    if (deal.delivery_time, deal.pickup_time) != (delivery, pickup):
        raise Refused("times_changed")


def asks_reconfirm_by(deal: Deal) -> bool:
    """Whether setting the final times asks until when to reconfirm: only
    while whoever rents the piece has never reconfirmed. A change after a
    reconfirmation is made without it (question 189 of the plan)."""
    return deal.reconfirmed_at is None


def check_reconfirm_until(day: date | None, *, today: date, gig_date: date) -> date:
    """Refuses a last day to reconfirm that is missing, or that does not fall
    between today and the day of the gig, both included. A day already gone
    would cancel the deal at once, to the blame of whoever rents the piece
    (review of PR #144)."""
    if day is None:
        raise Refused("reconfirm_until_missing")
    if not today <= day <= gig_date:
        raise Refused("reconfirm_until_out_of_range")
    return day


def reconfirm_deadline(day: date, zone: ZoneInfo) -> datetime:
    """The moment the last day to reconfirm ends, at the venue: from then the
    deal is cancelled if it was never reconfirmed."""
    return datetime.combine(day + timedelta(days=1), time(), tzinfo=zone)


def reconfirm_until(deadline: datetime, zone: ZoneInfo) -> date:
    """The last day to reconfirm, at the venue: the one the deadline ends. A
    deadline at midnight ends the day before."""
    at_the_venue = deadline.astimezone(zone)
    if at_the_venue.time() == time():
        return at_the_venue.date() - timedelta(days=1)
    return at_the_venue.date()


def outcome_marked_by(deal: Deal, who: Who) -> MarkedOutcome | None:
    """What `who` marked of the other party, if they did."""
    if who == Who.ORGANIZER:
        return _marked(
            deal.organizer_outcome,
            deal.organizer_outcome_reasons,
            deal.organizer_outcome_note,
            deal.organizer_outcome_at,
        )
    if who == Who.SUPPLIER:
        return _marked(
            deal.supplier_outcome,
            deal.supplier_outcome_reasons,
            deal.supplier_outcome_note,
            deal.supplier_outcome_at,
        )
    return None


def _marked(
    outcome: Outcome | None,
    reasons: list[Reason] | None,
    note: str | None,
    marked_at: datetime | None,
) -> MarkedOutcome | None:
    if outcome is None:
        return None
    return MarkedOutcome(
        outcome, tuple(Reason(each) for each in reasons or ()), note, marked_at
    )


def _marked_by(deal: Deal, who: Who) -> bool:
    return outcome_marked_by(deal, who) is not None


def check_reasons(who: Who, outcome: Outcome, reasons: Iterable[Reason]) -> None:
    """Refuses reasons that do not go with the outcome: a failed one needs at
    least one, and all of them from the list of whoever marks it. A fulfilled
    one has none."""
    chosen = set(reasons)
    if outcome == Outcome.FULFILLED and chosen:
        raise Refused("outcome_reasons_unexpected")
    if outcome == Outcome.FAILED and not chosen:
        raise Refused("outcome_reasons_missing")
    if not chosen <= REASONS[who]:
        raise Refused("outcome_reason_unknown")


# How many times a wanted may be chosen, counting the replies chosen again, so
# that nobody sends email after email to an address they wrote in a reply, or
# runs the email provider out of its quota. Provisional, as the cap on replies.
MAX_CHOICES = 20


def check_choices_left(made: int) -> None:
    """Refuses to choose once the wanted was chosen `MAX_CHOICES` times."""
    if made >= MAX_CHOICES:
        raise Refused("too_many_requests")


def check_choosable(reply_id: int, declined: Iterable[int]) -> None:
    """Refuses to choose a reply whose author already said they cannot bring
    the piece. `declined` are the replies of the wanted whose deal was
    declined."""
    if reply_id in declined:
        raise Refused("reply_declined")


# Why the chosen replier may no longer read their deal, as the code of the
# refusal that tells it when they open the link of the email again.
_GONE = {
    State.CHOICE_WITHDRAWN: "deal_choice_withdrawn",
    State.EXPIRED: "deal_expired",
    State.DECLINED: "deal_declined",
}


def gone_code(state: State) -> str | None:
    """The code for a deal in `state` for its chosen replier, or `None` if it
    is not one of the three ways it goes."""
    return _GONE.get(state)


def names_the_organizer(state: State) -> bool:
    """Whether the replier who may no longer read the deal is told who
    organizes: only once they said they cannot bring it, since the email they
    were chosen with already named them and they told them so."""
    return state == State.DECLINED


def opens_session(state: State) -> bool:
    """Whether the link of the "you have been chosen" email signs its replier
    in: only while the deal waits for them to accept it, before the deadline
    of its wanted (question 235 of the plan). Afterwards they sign in with
    their code."""
    return state == State.CHOSEN


def check_whom_to_call(name: str | None, phone: str | None) -> None:
    """Refuses to choose a reply while the gig sheet does not say whom to
    call: the deal gives that name and that phone to whoever rents the piece
    (question 236 of the plan)."""
    if not name or not phone:
        raise Refused("gig_sheet_without_whom_to_call")


def share_of(price: Decimal, payers: int) -> Decimal:
    """What each band that pays puts in, to the cent."""
    return (price / payers).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
