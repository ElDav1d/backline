"""The gig sheet: the backline a gig needs, piece by piece, and who provides
each one."""

from dataclasses import dataclass
from datetime import date, datetime, time
from enum import StrEnum


@dataclass(frozen=True)
class GigSheet:
    id: int
    # What opens it, which cannot be guessed.
    link: str
    # Whose it is: the address of the one who created it.
    organizer: str
    gig_date: date
    # The data of the concert. The times are those of the venue's clock. A gig
    # sheet from before they were asked has none of them, and the rest are
    # optional.
    venue: str | None = None
    city: str | None = None
    address: str | None = None
    contact_name: str | None = None
    contact_phone: str | None = None
    soundcheck_time: time | None = None
    gig_time: time | None = None
    end_time: time | None = None


@dataclass(frozen=True)
class Band:
    id: int
    name: str


class Provider(StrEnum):
    BAND = "band"
    VENUE = "venue"


@dataclass(frozen=True)
class Piece:
    id: int
    name: str
    # Nobody provides it yet when it is `None`.
    provided_by: Provider | None
    # The band that provides it, when a band does.
    band_id: int | None
    # What to know about it to decide whether it fits. Free text, and `None`
    # when it was not written.
    specs: str | None


class Decision(StrEnum):
    ACCEPTS_SHARED = "accepts_shared"
    BRINGS_OWN = "brings_own"


@dataclass(frozen=True)
class BandDecision:
    """What a band says about a piece. Whose it is: the name that whoever said
    it declared, with the role they have in their band, since nobody in the
    lineup is identified."""

    piece_id: int
    band_id: int
    decision: Decision
    declared_by: str
    # A decision from before the role and the time were kept has neither.
    declared_role: str | None = None
    declared_at: datetime | None = None


def is_resolved(
    piece: Piece, *, asked: bool, unanswered: bool, brings_own: bool, rented: bool
) -> bool:
    """Whether nothing is missing for the piece: somebody provides it or
    whoever rents it brings it, or else, when it is not asked for in public
    and its wanted did not run out with no reply, a band brings its own and the
    piece travels."""
    if piece.provided_by is not None or rented:
        return True
    if asked or unanswered:
        return False
    return brings_own
