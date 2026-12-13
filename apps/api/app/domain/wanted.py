"""The wanted: a piece the gig sheet does not have covered, asked for in
public, and the state it is in at each moment."""

from dataclasses import dataclass
from datetime import datetime

from app.domain.deal import Deal
from app.domain.permissions import State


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


@dataclass(frozen=True)
class Reply:
    id: int
    wanted_id: int
    # Whose it is. Nobody else sees it.
    email: str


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
