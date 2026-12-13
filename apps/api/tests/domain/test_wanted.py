from dataclasses import replace
from datetime import UTC, datetime

import pytest

from app.domain.deal import Deal
from app.domain.permissions import State
from app.domain.wanted import Wanted, wanted_state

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
