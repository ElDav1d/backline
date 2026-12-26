"""What happened in the product and when, to answer later the hypotheses that
the state of things does not keep. A fact holds no name, phone nor email."""

from dataclasses import dataclass
from datetime import date, datetime
from enum import StrEnum
from zoneinfo import ZoneInfo

from app.domain.deal import Outcome
from app.domain.permissions import Who


class FactKind(StrEnum):
    WANTED_PUBLISHED = "wanted_published"
    REPLY_RECEIVED = "reply_received"
    REPLY_CHOSEN = "reply_chosen"
    DEAL_CLOSED = "deal_closed"
    DEAL_RECONFIRMED = "deal_reconfirmed"
    DEAL_CANCELLED = "deal_cancelled"
    OUTCOME_MARKED = "outcome_marked"


@dataclass(frozen=True)
class Fact:
    kind: FactKind
    at: datetime
    wanted_id: int
    reply_id: int | None = None
    deal_id: int | None = None
    # The party that cancelled or that marks. Missing in a cancellation nobody
    # did: the deal was never reconfirmed by its deadline.
    who: Who | None = None
    # What whoever marks says of the other party.
    outcome: Outcome | None = None
    # Of a cancellation only.
    days_before_gig: int | None = None


def days_before_gig(cancelled_at: datetime, *, gig_date: date, zone: ZoneInfo) -> int:
    """How many days are left until the day of the gig, at the venue, on the
    day of `cancelled_at`: 0 on the day of the gig. Never negative: a deadline
    to reconfirm that ends with the day of the gig ends the day after it."""
    return max(0, (gig_date - cancelled_at.astimezone(zone).date()).days)
