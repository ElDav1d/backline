from datetime import UTC, datetime

import pytest

from app.domain.sign_in import (
    SignInCode,
    code_usable,
    may_ask_for_code,
    may_try_code,
)

SENT_AT = datetime(2030, 1, 1, 12, 0, tzinfo=UTC)


def code(*, attempts: int = 0, used_at: datetime | None = None) -> SignInCode:
    return SignInCode(
        id=1,
        email="organizer@example.test",
        code_digest="digest",
        created_at=SENT_AT,
        attempts=attempts,
        used_at=used_at,
    )


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        (datetime(2030, 1, 1, 12, 9, 59, tzinfo=UTC), True),
        (datetime(2030, 1, 1, 12, 10, tzinfo=UTC), False),
        (datetime(2030, 1, 1, 12, 11, tzinfo=UTC), False),
    ],
)
def test_a_code_expires_10_minutes_after_it_was_sent(
    now: datetime, expected: bool
) -> None:
    assert code_usable(code(), now) == expected


@pytest.mark.parametrize(
    ("attempts", "expected"),
    [
        (0, True),
        (4, True),
        (5, False),
    ],
)
def test_a_code_admits_5_attempts(attempts: int, expected: bool) -> None:
    now = datetime(2030, 1, 1, 12, 1, tzinfo=UTC)

    assert code_usable(code(attempts=attempts), now) == expected


@pytest.mark.parametrize(
    ("used_at", "expected"),
    [
        (None, True),
        (datetime(2030, 1, 1, 12, 1, tzinfo=UTC), False),
    ],
)
def test_a_code_is_worth_one_use(used_at: datetime | None, expected: bool) -> None:
    now = datetime(2030, 1, 1, 12, 2, tzinfo=UTC)

    assert code_usable(code(used_at=used_at), now) == expected


@pytest.mark.parametrize(
    ("for_address", "from_origin", "expected"),
    [
        (0, 0, True),
        (4, 19, True),
        (5, 0, False),
        (0, 20, False),
    ],
)
def test_asking_for_codes_is_capped_per_address_and_per_origin(
    for_address: int, from_origin: int, expected: bool
) -> None:
    assert (
        may_ask_for_code(for_address=for_address, from_origin=from_origin) == expected
    )


@pytest.mark.parametrize(
    ("failed_for_address", "expected"),
    [
        (0, True),
        (9, True),
        (10, False),
        (11, False),
    ],
)
def test_trying_codes_is_capped_at_10_wrong_attempts_per_address_and_day(
    failed_for_address: int, expected: bool
) -> None:
    assert may_try_code(failed_for_address=failed_for_address) == expected
