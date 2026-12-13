"""The gig sheet: the backline a gig needs, piece by piece, and who provides
each one."""

from dataclasses import dataclass
from datetime import date
from enum import StrEnum


@dataclass(frozen=True)
class GigSheet:
    id: int
    # What opens it, which cannot be guessed.
    link: str
    # Whose it is: the address of the one who created it.
    organizer: str
    gig_date: date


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


class Decision(StrEnum):
    ACCEPTS_SHARED = "accepts_shared"
    BRINGS_OWN = "brings_own"


@dataclass(frozen=True)
class BandDecision:
    """What a band says about a piece. Whose it is: the name that whoever said
    it declared, since nobody in the lineup is identified."""

    piece_id: int
    band_id: int
    decision: Decision
    declared_by: str
