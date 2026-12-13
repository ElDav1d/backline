"""The deal between the lineup and whoever rents them a piece, and the state
it is in at each moment."""

from dataclasses import dataclass
from datetime import date, datetime
from enum import StrEnum
from zoneinfo import ZoneInfo

from app.domain.permissions import State, Who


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
