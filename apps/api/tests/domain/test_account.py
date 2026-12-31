"""PROTOTYPE (#563). The reputation the latest outcomes give."""

import pytest

from app.domain.account import Reputation, matches, reputation_of
from app.domain.deal import Outcome

OK = Outcome.FULFILLED
KO = Outcome.FAILED


@pytest.mark.parametrize(
    ("outcomes", "expected"),
    [
        ([], Reputation.UNKNOWN),
        ([OK], Reputation.UNKNOWN),
        ([OK, OK], Reputation.TRUSTED),
        ([KO], Reputation.QUESTIONED),
        ([KO, OK], Reputation.QUESTIONED),
        ([OK, OK, KO], Reputation.UNKNOWN),
        ([OK, OK, OK, KO], Reputation.UNKNOWN),
        ([OK, OK, OK, OK, KO], Reputation.TRUSTED),
        # Only the latest five count: the old failure no longer weighs.
        ([OK, OK, OK, OK, OK, KO, KO], Reputation.TRUSTED),
        ([KO, KO, OK, OK, OK, OK, OK], Reputation.QUESTIONED),
    ],
)
def test_a_failure_weighs_twice_a_fulfilled_deal_over_the_latest_five(
    outcomes: list[Outcome], expected: Reputation
) -> None:
    assert reputation_of(outcomes).reputation == expected


@pytest.mark.parametrize(
    ("search", "text", "expected"),
    [
        (None, "Cádiz", True),
        (" ", None, True),
        ("cadiz", "Cádiz", True),
        ("CÁD", "Cádiz", True),
        ("bilbao", "Cádiz", False),
        ("cadiz", None, False),
    ],
)
def test_a_search_minds_neither_accents_nor_capitals(
    search: str | None, text: str | None, expected: bool
) -> None:
    assert matches(search, text) == expected
