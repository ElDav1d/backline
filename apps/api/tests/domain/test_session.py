from datetime import UTC, datetime

import pytest

from app.domain.session import Session, session_alive


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        (datetime(2030, 1, 31, 11, 59, tzinfo=UTC), True),
        (datetime(2030, 1, 31, 12, 0, tzinfo=UTC), False),
        (datetime(2030, 2, 1, 12, 0, tzinfo=UTC), False),
    ],
)
def test_a_session_lasts_30_days_from_its_last_use(
    now: datetime, expected: bool
) -> None:
    session = Session(
        email="organizer@example.test",
        last_used_at=datetime(2030, 1, 1, 12, 0, tzinfo=UTC),
    )

    assert session_alive(session, now) == expected
