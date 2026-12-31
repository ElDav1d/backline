"""PROTOTYPE (#563), not to be merged. The account of whoever organizes or
rents, and the reputation the outcomes of their deals give them."""

import unicodedata
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date, datetime
from enum import StrEnum

from app.domain.deal import Outcome
from app.domain.refusal import Refused

PASSWORD_MIN_LENGTH = 8

# How many outcomes count, the latest ones: an old failure stops weighing.
OUTCOMES_COUNTED = 5
# A failure weighs twice what a fulfilled deal does.
FULFILLED_WEIGHT = 1
FAILED_WEIGHT = -2
# From this score on, the reputation is the good one. Below zero, the bad one.
TRUSTED_FROM = 2


class Role(StrEnum):
    ORGANIZER = "organizer"
    SUPPLIER = "supplier"


class Reputation(StrEnum):
    """The three states: good, neutral and bad. In the interface they are «De
    fiar», «Por conocer» and «En entredicho»."""

    TRUSTED = "trusted"
    UNKNOWN = "unknown"
    QUESTIONED = "questioned"


@dataclass(frozen=True)
class Account:
    email: str
    name: str
    role: Role
    # The area whoever rents covers. Whoever organizes has none.
    zone: str | None
    # What is kept of the password. An account opened with Google has none.
    password_hash: str | None
    with_google: bool


@dataclass(frozen=True)
class ReputationCount:
    reputation: Reputation
    # Of the outcomes that count, how many of each.
    fulfilled: int
    failed: int


@dataclass(frozen=True)
class ListedWanted:
    """A wanted on the public list: only what its public page already shows."""

    id: int
    piece: str
    gig_date: date
    venue: str | None
    city: str | None
    deadline: datetime


@dataclass(frozen=True)
class SentReply:
    """A reply of whoever rents, on their panel, and the deal it led to."""

    wanted_id: int
    piece: str
    gig_date: date
    city: str | None
    deal_id: int | None


def check_password(password: str) -> None:
    if len(password) < PASSWORD_MIN_LENGTH:
        raise Refused("password_too_short")


def check_zone(role: Role, zone: str | None) -> None:
    """Whoever rents says the area they cover: it is what makes them more than
    someone who replies."""
    if role is Role.SUPPLIER and not (zone and zone.strip()):
        raise Refused("zone_missing")


def reputation_of(outcomes: Sequence[Outcome]) -> ReputationCount:
    """The reputation that what the other party said gives, from the latest
    outcome to the oldest. With none, nobody knows them yet."""
    counted = outcomes[:OUTCOMES_COUNTED]
    fulfilled = sum(1 for outcome in counted if outcome is Outcome.FULFILLED)
    failed = len(counted) - fulfilled
    score = fulfilled * FULFILLED_WEIGHT + failed * FAILED_WEIGHT
    if score >= TRUSTED_FROM:
        return ReputationCount(Reputation.TRUSTED, fulfilled, failed)
    if score < 0:
        return ReputationCount(Reputation.QUESTIONED, fulfilled, failed)
    return ReputationCount(Reputation.UNKNOWN, fulfilled, failed)


def _plain(text: str) -> str:
    """Without capitals nor accents: «Cádiz» is found by «cadiz»."""
    decomposed = unicodedata.normalize("NFD", text.casefold())
    return "".join(letter for letter in decomposed if not unicodedata.combining(letter))


def matches(search: str | None, text: str | None) -> bool:
    """Whether what is searched for is in the text. An empty search finds
    everything, and a text that is missing is found only by an empty one."""
    if search is None or not search.strip():
        return True
    if text is None:
        return False
    return _plain(search.strip()) in _plain(text)


def found_by(
    listed: Sequence[ListedWanted], *, city: str | None, piece: str | None
) -> list[ListedWanted]:
    """The wanted of the list that are in the city and ask for the piece."""
    return [
        wanted
        for wanted in listed
        if matches(city, wanted.city) and matches(piece, wanted.piece)
    ]
