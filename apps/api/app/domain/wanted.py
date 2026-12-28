"""The wanted: a piece the gig sheet does not have covered, asked for in
public, and the state it is in at each moment."""

from dataclasses import dataclass
from datetime import date, datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from app.domain.deal import Deal, is_cancelled
from app.domain.permissions import ADMITS_REPLIES, State
from app.domain.refusal import Refused

# How long before its deadline a wanted that still admits replies carries
# tension. Provisional: no document says how near is near.
NEAR_DEADLINE = timedelta(days=3)

# How many replies a wanted takes, so that nobody fills the inbox of whoever
# organizes or runs the email provider out of its quota. Provisional: 20 for
# now, decided on 21 December (question 222 of the plan); reviewed before the
# product opens to strangers (#137).
MAX_REPLIES = 20


@dataclass(frozen=True)
class Wanted:
    id: int
    # Whose it is: the organizer of this gig sheet.
    gig_sheet_id: int
    piece_id: int
    # The piece it asks for.
    name: str
    deadline: datetime
    closed_at: datetime | None
    # The plan B: a band of the lineup provides the piece, or the venue does,
    # or it is played with something else. One of the three, and a wanted
    # from before it was asked has none.
    plan_b_band_id: int | None = None
    plan_b_venue: bool | None = None
    plan_b_played_with: str | None = None


@dataclass(frozen=True)
class PlanB:
    """What happens with the piece if there is no deal: a band of the lineup
    provides it, or the venue does, or it is played with something else.
    Exactly one of the three."""

    band_id: int | None = None
    venue: bool = False
    played_with: str | None = None

    def __post_init__(self) -> None:
        said = [self.band_id is not None, self.venue, self.played_with is not None]
        assert sum(said) == 1, "A plan B says exactly one thing"


@dataclass(frozen=True)
class Reply:
    id: int
    wanted_id: int
    # Whose it is. Nobody else sees it.
    email: str
    # What whoever replied says: the piece they have, how it is, what they ask
    # for it in euros, and whether somebody of the lineup knows them. A reply
    # from before they were asked has none of them.
    piece: str | None = None
    specs: str | None = None
    price: Decimal | None = None
    vouched: bool = False


def plan_b_of(wanted: Wanted) -> PlanB | None:
    """Its plan B, or `None` in a wanted from before it was asked."""
    if wanted.plan_b_band_id is not None:
        return PlanB(band_id=wanted.plan_b_band_id)
    if wanted.plan_b_venue:
        return PlanB(venue=True)
    if wanted.plan_b_played_with is not None:
        return PlanB(played_with=wanted.plan_b_played_with)
    return None


def wanted_state(
    wanted: Wanted, *, replied: bool, deal: Deal | None, now: datetime
) -> State:
    """`replied` says whether it has a reply, and `deal` is its deal whose
    choice was not withdrawn, if it has one."""
    if wanted.closed_at is not None or (deal is not None and deal.closed):
        return State.CLOSED
    if now >= wanted.deadline:
        return State.EXPIRED
    if deal is not None:
        return State.CHOSEN
    if replied:
        return State.REPLIED
    return State.OPEN


def plan_b_enters(wanted: Wanted, *, deal: Deal | None, now: datetime) -> bool:
    """Whether its plan B is what happens with the piece: its deal was
    cancelled, by one of its parties or for not being reconfirmed in time, or
    its deadline passed with no closed deal. `deal` is its deal whose choice
    was not withdrawn."""
    if deal is not None and deal.closed:
        return is_cancelled(deal, now)
    return wanted.closed_at is None and now >= wanted.deadline


def closed_reason(wanted: Wanted, *, deal: Deal | None, now: datetime) -> str | None:
    """Why a wanted no longer admits replies, as the code of the refusal that
    tells it to whoever may no longer read it, or `None` while it admits them.
    It is the first that holds of a closed deal, closed by its organizer and
    its deadline passed. `deal` is its deal whose choice was not withdrawn."""
    if deal is not None and deal.closed:
        return "wanted_closed_by_deal"
    if wanted.closed_at is not None:
        return "wanted_closed_by_organizer"
    if now >= wanted.deadline:
        return "wanted_expired"
    return None


def check_deadline(
    deadline: datetime, *, gig_date: date, zone: ZoneInfo, now: datetime
) -> None:
    """Refuses a deadline that has already passed, or whose day, at the venue,
    is after the day of the gig."""
    today = now.astimezone(zone).date()
    if deadline <= now or not today <= deadline.astimezone(zone).date() <= gig_date:
        raise Refused("deadline_out_of_range")


def deadline_is_near(wanted: Wanted, state: State, now: datetime) -> bool:
    """Whether a wanted that admits replies is close to its deadline."""
    return state in ADMITS_REPLIES and now >= wanted.deadline - NEAR_DEADLINE
