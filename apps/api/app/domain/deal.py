"""The deal between the lineup and whoever rents them a piece, and the state
it is in at each moment."""

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date, datetime
from decimal import ROUND_HALF_UP, Decimal
from enum import StrEnum
from zoneinfo import ZoneInfo

from app.domain.permissions import State, Who
from app.domain.refusal import Refused


class Outcome(StrEnum):
    FULFILLED = "fulfilled"
    FAILED = "failed"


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
    if deal.cancelled_at is not None or _not_reconfirmed_in_time(deal, now):
        return State.CANCELLED
    today = now.astimezone(zone).date()
    if today > gig_date:
        return State.OUTCOME_MARKED if _marked_by(deal, asked_by) else State.AFTER_GIG
    if today == gig_date:
        return State.GIG_DAY
    if deal.reconfirmed_at is not None:
        return State.RECONFIRMED
    if deal.reconfirm_by is not None:
        return State.TIMES_SET
    return State.CLOSED


def _not_reconfirmed_in_time(deal: Deal, now: datetime) -> bool:
    return (
        deal.reconfirm_by is not None
        and deal.reconfirmed_at is None
        and now >= deal.reconfirm_by
    )


def _marked_by(deal: Deal, who: Who) -> bool:
    if who == Who.ORGANIZER:
        return deal.organizer_outcome is not None
    if who == Who.SUPPLIER:
        return deal.supplier_outcome is not None
    return False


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
