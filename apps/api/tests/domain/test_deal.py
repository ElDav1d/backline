from dataclasses import replace
from datetime import UTC, date, datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

import pytest

from app.domain.deal import (
    Deal,
    Outcome,
    check_choices_left,
    check_choosable,
    check_whom_to_call,
    deal_state,
    gone_code,
    names_the_organizer,
    opens_session,
    share_of,
)
from app.domain.permissions import State, Who
from app.domain.refusal import Refused

MADRID = ZoneInfo("Europe/Madrid")
DEADLINE = datetime(2030, 1, 10, tzinfo=UTC)
GIG_DATE = date(2030, 2, 1)
EARLIER = datetime(2030, 1, 5, tzinfo=UTC)
RECONFIRM_BY = datetime(2030, 1, 28, tzinfo=UTC)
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
CLOSED = replace(CHOSEN, organizer_accepted_at=EARLIER, supplier_accepted_at=EARLIER)
TIMES_SET = replace(CLOSED, reconfirm_by=RECONFIRM_BY)
RECONFIRMED = replace(TIMES_SET, reconfirmed_at=EARLIER)
MARKED_BY_ORGANIZER = replace(RECONFIRMED, organizer_outcome=Outcome.FULFILLED)
MARKED_BY_SUPPLIER = replace(RECONFIRMED, supplier_outcome=Outcome.FAILED)


@pytest.mark.parametrize(
    ("deal", "now", "asked_by", "expected"),
    [
        (CHOSEN, EARLIER, Who.REPLIER, State.CHOSEN),
        (
            replace(CHOSEN, organizer_accepted_at=EARLIER),
            EARLIER,
            Who.REPLIER,
            State.CHOSEN,
        ),
        (CHOSEN, DEADLINE, Who.REPLIER, State.EXPIRED),
        (
            replace(CHOSEN, withdrawn_at=EARLIER, declined_at=EARLIER),
            EARLIER,
            Who.REPLIER,
            State.DECLINED,
        ),
        (
            replace(CHOSEN, withdrawn_at=EARLIER, declined_at=EARLIER),
            DEADLINE,
            Who.REPLIER,
            State.DECLINED,
        ),
        (
            replace(CHOSEN, withdrawn_at=EARLIER),
            EARLIER,
            Who.REPLIER,
            State.CHOICE_WITHDRAWN,
        ),
        (
            replace(CHOSEN, withdrawn_at=EARLIER),
            DEADLINE,
            Who.REPLIER,
            State.CHOICE_WITHDRAWN,
        ),
        (
            replace(CLOSED, withdrawn_at=EARLIER),
            EARLIER,
            Who.SUPPLIER,
            State.CHOICE_WITHDRAWN,
        ),
        (CLOSED, DEADLINE, Who.SUPPLIER, State.CLOSED),
        (
            TIMES_SET,
            datetime(2030, 1, 27, 23, 59, tzinfo=UTC),
            Who.SUPPLIER,
            State.TIMES_SET,
        ),
        (TIMES_SET, RECONFIRM_BY, Who.SUPPLIER, State.CANCELLED),
        (RECONFIRMED, RECONFIRM_BY, Who.SUPPLIER, State.RECONFIRMED),
        (
            replace(RECONFIRMED, cancelled_at=EARLIER),
            EARLIER,
            Who.SUPPLIER,
            State.CANCELLED,
        ),
        (
            RECONFIRMED,
            datetime(2030, 2, 1, 12, 0, tzinfo=UTC),
            Who.SUPPLIER,
            State.GIG_DAY,
        ),
        (
            RECONFIRMED,
            datetime(2030, 2, 2, 12, 0, tzinfo=UTC),
            Who.SUPPLIER,
            State.AFTER_GIG,
        ),
        (
            replace(RECONFIRMED, cancelled_at=EARLIER),
            datetime(2030, 2, 2, tzinfo=UTC),
            Who.SUPPLIER,
            State.CANCELLED,
        ),
        (
            MARKED_BY_ORGANIZER,
            datetime(2030, 2, 2, tzinfo=UTC),
            Who.ORGANIZER,
            State.OUTCOME_MARKED,
        ),
        (
            MARKED_BY_ORGANIZER,
            datetime(2030, 2, 2, tzinfo=UTC),
            Who.SUPPLIER,
            State.AFTER_GIG,
        ),
        (
            MARKED_BY_SUPPLIER,
            datetime(2030, 2, 2, tzinfo=UTC),
            Who.SUPPLIER,
            State.OUTCOME_MARKED,
        ),
        (
            MARKED_BY_SUPPLIER,
            datetime(2030, 2, 2, tzinfo=UTC),
            Who.ORGANIZER,
            State.AFTER_GIG,
        ),
        (
            MARKED_BY_SUPPLIER,
            datetime(2030, 2, 2, tzinfo=UTC),
            Who.ANYONE,
            State.AFTER_GIG,
        ),
    ],
)
def test_a_deal_goes_from_chosen_to_closed_and_through_the_gig(
    deal: Deal, now: datetime, asked_by: Who, expected: State
) -> None:
    assert (
        deal_state(
            deal,
            deadline=DEADLINE,
            gig_date=GIG_DATE,
            zone=MADRID,
            now=now,
            asked_by=asked_by,
        )
        == expected
    )


@pytest.mark.parametrize(
    ("gig_date", "now", "expected"),
    [
        # In winter Madrid is an hour ahead of UTC.
        (date(2030, 2, 1), datetime(2030, 1, 31, 22, 59, tzinfo=UTC), State.CLOSED),
        (date(2030, 2, 1), datetime(2030, 1, 31, 23, 0, tzinfo=UTC), State.GIG_DAY),
        (date(2030, 2, 1), datetime(2030, 2, 1, 22, 59, tzinfo=UTC), State.GIG_DAY),
        (date(2030, 2, 1), datetime(2030, 2, 1, 23, 0, tzinfo=UTC), State.AFTER_GIG),
        # In summer, two hours.
        (date(2030, 7, 1), datetime(2030, 6, 30, 21, 59, tzinfo=UTC), State.CLOSED),
        (date(2030, 7, 1), datetime(2030, 6, 30, 22, 0, tzinfo=UTC), State.GIG_DAY),
        (date(2030, 7, 1), datetime(2030, 7, 1, 21, 59, tzinfo=UTC), State.GIG_DAY),
        (date(2030, 7, 1), datetime(2030, 7, 1, 22, 0, tzinfo=UTC), State.AFTER_GIG),
    ],
)
def test_the_day_of_the_gig_runs_from_midnight_to_midnight_at_the_venue(
    gig_date: date, now: datetime, expected: State
) -> None:
    assert (
        deal_state(
            CLOSED,
            deadline=DEADLINE,
            gig_date=gig_date,
            zone=MADRID,
            now=now,
            asked_by=Who.SUPPLIER,
        )
        == expected
    )


def test_a_reply_whose_author_said_they_cannot_bring_it_is_not_chosen_again() -> None:
    with pytest.raises(Refused) as refused:
        check_choosable(2, [1, 2])

    assert refused.value.code == "reply_declined"


def test_any_other_reply_may_be_chosen() -> None:
    check_choosable(3, [1, 2])


@pytest.mark.parametrize(
    ("state", "expected"),
    [
        (State.CHOICE_WITHDRAWN, "deal_choice_withdrawn"),
        (State.EXPIRED, "deal_expired"),
        (State.DECLINED, "deal_declined"),
        (State.CHOSEN, None),
        (State.CLOSED, None),
        (State.CANCELLED, None),
    ],
)
def test_the_chosen_replier_is_told_why_the_deal_went(
    state: State, expected: str | None
) -> None:
    assert gone_code(state) == expected


@pytest.mark.parametrize(
    ("state", "expected"),
    [
        (State.DECLINED, True),
        (State.CHOICE_WITHDRAWN, False),
        (State.EXPIRED, False),
    ],
)
def test_the_organizer_is_named_only_to_whoever_said_they_cannot_bring_it(
    state: State, expected: bool
) -> None:
    assert names_the_organizer(state) is expected


def test_a_wanted_is_chosen_up_to_20_times() -> None:
    check_choices_left(19)


def test_a_wanted_chosen_20_times_is_not_chosen_again() -> None:
    with pytest.raises(Refused) as refused:
        check_choices_left(20)

    assert refused.value.code == "too_many_requests"


@pytest.mark.parametrize(
    ("state", "expected"),
    [
        (State.CHOSEN, True),
        (State.CLOSED, False),
        (State.EXPIRED, False),
        (State.CHOICE_WITHDRAWN, False),
        (State.DECLINED, False),
    ],
)
def test_the_link_of_the_email_signs_in_only_while_the_deal_waits(
    state: State, expected: bool
) -> None:
    assert opens_session(state) is expected


@pytest.mark.parametrize(
    ("name", "phone"),
    [(None, "611 111 111"), ("Ana", None), ("", "611 111 111"), ("Ana", "")],
)
def test_a_reply_is_not_chosen_without_whom_to_call(
    name: str | None, phone: str | None
) -> None:
    with pytest.raises(Refused) as refused:
        check_whom_to_call(name, phone)

    assert refused.value.code == "gig_sheet_without_whom_to_call"


def test_a_reply_is_chosen_with_whom_to_call() -> None:
    check_whom_to_call("Ana", "611 111 111")


@pytest.mark.parametrize(
    ("price", "payers", "expected"),
    [
        (Decimal(40), 2, Decimal("20.00")),
        (Decimal(40), 3, Decimal("13.33")),
        (Decimal("0.05"), 2, Decimal("0.03")),
        (Decimal(40), 1, Decimal("40.00")),
    ],
)
def test_each_band_that_pays_puts_in_its_share_to_the_cent(
    price: Decimal, payers: int, expected: Decimal
) -> None:
    assert share_of(price, payers) == expected
