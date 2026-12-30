from dataclasses import replace
from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

import pytest

from app.domain.deal import Deal
from app.domain.permissions import State
from app.domain.refusal import Refused
from app.domain.wanted import (
    Wanted,
    check_deadline,
    closed_reason,
    plan_b_enters,
    wanted_state,
)

DEADLINE = datetime(2030, 1, 10, tzinfo=UTC)
BEFORE = datetime(2030, 1, 9, 23, 59, tzinfo=UTC)
WANTED = Wanted(
    id=1, gig_sheet_id=1, piece_id=1, name="combo", deadline=DEADLINE, closed_at=None
)
CHOSEN = Deal(
    id=1,
    wanted_id=1,
    reply_id=1,
    reply_author="supplier@example.test",
    withdrawn_at=None,
    organizer_accepted_at=None,
    supplier_accepted_at=None,
    reconfirm_by=None,
    reconfirmed_at=None,
    cancelled_at=None,
    organizer_outcome=None,
    supplier_outcome=None,
)
CLOSED = replace(CHOSEN, organizer_accepted_at=BEFORE, supplier_accepted_at=BEFORE)


@pytest.mark.parametrize(
    ("closed_at", "replied", "deal", "now", "expected"),
    [
        (None, False, None, BEFORE, State.OPEN),
        (None, True, None, BEFORE, State.REPLIED),
        (None, True, CHOSEN, BEFORE, State.CHOSEN),
        (None, False, None, DEADLINE, State.EXPIRED),
        (None, True, CHOSEN, DEADLINE, State.EXPIRED),
        (BEFORE, True, None, BEFORE, State.CLOSED),
        (BEFORE, False, None, DEADLINE, State.CLOSED),
        (None, True, CLOSED, BEFORE, State.CLOSED),
        (None, True, CLOSED, DEADLINE, State.CLOSED),
    ],
)
def test_a_wanted_admits_replies_until_its_deadline_or_until_it_is_closed(
    closed_at: datetime | None,
    replied: bool,
    deal: Deal | None,
    now: datetime,
    expected: State,
) -> None:
    wanted = replace(WANTED, closed_at=closed_at)

    assert wanted_state(wanted, replied=replied, deal=deal, now=now) == expected


@pytest.mark.parametrize(
    ("closed_at", "deal", "now", "expected"),
    [
        (None, None, BEFORE, False),
        (None, None, DEADLINE, True),
        (None, CHOSEN, BEFORE, False),
        (None, CHOSEN, DEADLINE, True),
        # Closed by whoever organizes: nothing is asked for any more.
        (BEFORE, None, DEADLINE, False),
        (None, CLOSED, DEADLINE, False),
        (None, replace(CLOSED, cancelled_at=BEFORE), BEFORE, True),
        (None, replace(CLOSED, reconfirm_by=DEADLINE), BEFORE, False),
        (None, replace(CLOSED, reconfirm_by=DEADLINE), DEADLINE, True),
    ],
)
def test_the_plan_b_enters_once_there_is_no_deal_to_wait_for(
    closed_at: datetime | None, deal: Deal | None, now: datetime, expected: bool
) -> None:
    wanted = replace(WANTED, closed_at=closed_at)

    assert plan_b_enters(wanted, deal=deal, now=now) is expected


MADRID = ZoneInfo("Europe/Madrid")
NOW = datetime(2030, 1, 1, 12, 0, tzinfo=UTC)


@pytest.mark.parametrize(
    ("deadline", "refused"),
    [
        (datetime(2030, 1, 1, 10, 0, tzinfo=UTC), True),
        (datetime(2030, 1, 1, 12, 0, tzinfo=UTC), True),
        (datetime(2029, 12, 31, 22, 0, tzinfo=UTC), True),
        (datetime(2030, 1, 1, 22, 59, tzinfo=UTC), False),
        (datetime(2030, 2, 1, 22, 59, tzinfo=UTC), False),
        (datetime(2030, 2, 1, 23, 30, tzinfo=UTC), True),
    ],
)
def test_a_deadline_is_from_now_to_the_day_of_the_gig_at_the_venue(
    deadline: datetime, refused: bool
) -> None:
    gig_date = date(2030, 2, 1)

    if refused:
        with pytest.raises(Refused):
            check_deadline(deadline, gig_date=gig_date, zone=MADRID, now=NOW)
    else:
        check_deadline(deadline, gig_date=gig_date, zone=MADRID, now=NOW)


@pytest.mark.parametrize(
    ("closed_at", "deal", "now", "expected"),
    [
        (None, None, BEFORE, None),
        (None, CHOSEN, BEFORE, None),
        (None, None, DEADLINE, "wanted_expired"),
        (None, CHOSEN, DEADLINE, "wanted_expired"),
        (BEFORE, None, BEFORE, "wanted_closed_by_organizer"),
        (BEFORE, None, DEADLINE, "wanted_closed_by_organizer"),
        (None, CLOSED, BEFORE, "wanted_closed_by_deal"),
        (None, CLOSED, DEADLINE, "wanted_closed_by_deal"),
        (BEFORE, CLOSED, DEADLINE, "wanted_closed_by_deal"),
    ],
)
def test_a_wanted_that_no_longer_admits_replies_says_why(
    closed_at: datetime | None,
    deal: Deal | None,
    now: datetime,
    expected: str | None,
) -> None:
    wanted = replace(WANTED, closed_at=closed_at)

    assert closed_reason(wanted, deal=deal, now=now) == expected
