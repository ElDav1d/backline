from dataclasses import replace
from datetime import UTC, date, datetime, time
from zoneinfo import ZoneInfo

import pytest

from app.domain.deal import (
    Deal,
    FinalTime,
    Outcome,
    Reason,
    TimesBefore,
    asks_reconfirm_by,
    change_to_tell,
    changed_times,
    check_choices_left,
    check_choosable,
    check_reasons,
    check_reconfirm_until,
    check_times_seen,
    check_whom_to_call,
    covers_piece,
    deal_state,
    gone_code,
    names_the_organizer,
    opens_session,
    reconfirm_deadline,
    reconfirm_until,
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


# Reconfirmed at 17:00 and 0:30, and then the time of delivery changed.
AT_FIVE = replace(
    RECONFIRMED,
    delivery_time=time(17, 0),
    pickup_time=time(0, 30),
    reconfirmed_delivery_time=time(17, 0),
    reconfirmed_pickup_time=time(0, 30),
)
CHANGED = replace(AT_FIVE, delivery_time=time(16, 30))


def _state(deal: Deal, now: datetime) -> State:
    return deal_state(
        deal,
        deadline=DEADLINE,
        gig_date=GIG_DATE,
        zone=MADRID,
        now=now,
        asked_by=Who.SUPPLIER,
    )


def test_a_change_after_reconfirming_asks_to_reconfirm_again() -> None:
    assert _state(CHANGED, EARLIER) == State.TIMES_SET


def test_a_change_after_reconfirming_is_not_cancelled_once_the_deadline_passes() -> (
    None
):
    assert _state(CHANGED, datetime(2030, 1, 29, tzinfo=UTC)) == State.TIMES_SET


def test_a_change_after_reconfirming_asks_it_also_on_the_day_of_the_gig() -> None:
    assert _state(CHANGED, datetime(2030, 2, 1, 12, tzinfo=UTC)) == State.TIMES_SET


def test_a_change_after_reconfirming_goes_after_the_gig_from_the_day_after() -> None:
    assert _state(CHANGED, datetime(2030, 2, 2, 12, tzinfo=UTC)) == State.AFTER_GIG


def test_the_times_reconfirmed_again_are_reconfirmed() -> None:
    again = replace(CHANGED, reconfirmed_delivery_time=time(16, 30))

    assert _state(again, EARLIER) == State.RECONFIRMED


def test_the_same_times_as_reconfirmed_are_on_the_day_of_the_gig() -> None:
    assert _state(AT_FIVE, datetime(2030, 2, 1, 12, tzinfo=UTC)) == State.GIG_DAY


def test_a_reconfirmation_still_possible_on_the_day_of_the_gig_is_pending() -> None:
    by_gig_day = replace(TIMES_SET, reconfirm_by=datetime(2030, 2, 1, 23, tzinfo=UTC))

    assert _state(by_gig_day, datetime(2030, 2, 1, 12, tzinfo=UTC)) == (State.TIMES_SET)


def test_a_deal_without_times_is_on_the_day_of_the_gig() -> None:
    assert _state(CLOSED, datetime(2030, 2, 1, 12, tzinfo=UTC)) == State.GIG_DAY


def test_never_reconfirmed_is_cancelled_the_moment_its_deadline_ends() -> None:
    assert _state(TIMES_SET, RECONFIRM_BY) == State.CANCELLED


def test_a_closed_deal_covers_the_piece_while_it_is_not_cancelled() -> None:
    assert covers_piece(CLOSED, datetime(2030, 1, 20, tzinfo=UTC))
    assert covers_piece(TIMES_SET, datetime(2030, 1, 20, tzinfo=UTC))


def test_a_deal_not_closed_does_not_cover_the_piece() -> None:
    assert not covers_piece(replace(CLOSED, supplier_accepted_at=None), RECONFIRM_BY)


def test_a_deal_cancelled_by_a_party_does_not_cover_the_piece() -> None:
    cancelled = replace(CLOSED, cancelled_at=datetime(2030, 1, 15, tzinfo=UTC))

    assert not covers_piece(cancelled, datetime(2030, 1, 20, tzinfo=UTC))


def test_a_deal_never_reconfirmed_in_time_does_not_cover_the_piece() -> None:
    assert not covers_piece(TIMES_SET, RECONFIRM_BY)


@pytest.mark.parametrize(
    ("deal", "expected"),
    [
        (TIMES_SET, []),
        (AT_FIVE, []),
        (CHANGED, [FinalTime.DELIVERY]),
        (replace(AT_FIVE, pickup_time=time(1, 0)), [FinalTime.PICKUP]),
        (
            replace(CHANGED, pickup_time=time(1, 0)),
            [FinalTime.DELIVERY, FinalTime.PICKUP],
        ),
    ],
)
def test_the_times_that_changed_since_they_were_reconfirmed(
    deal: Deal, expected: list[FinalTime]
) -> None:
    assert changed_times(deal) == expected


def test_asks_until_when_to_reconfirm_only_while_never_reconfirmed() -> None:
    assert asks_reconfirm_by(TIMES_SET)
    assert not asks_reconfirm_by(CHANGED)


@pytest.mark.parametrize("day", [date(2030, 1, 1), date(2030, 1, 20), date(2030, 2, 1)])
def test_the_last_day_to_reconfirm_falls_between_today_and_the_gig(day: date) -> None:
    assert check_reconfirm_until(day, today=date(2030, 1, 1), gig_date=GIG_DATE) == day


@pytest.mark.parametrize(
    ("day", "code"),
    [
        (None, "reconfirm_until_missing"),
        (date(2029, 12, 31), "reconfirm_until_out_of_range"),
        (date(2030, 2, 2), "reconfirm_until_out_of_range"),
    ],
)
def test_refuses_a_last_day_to_reconfirm_missing_or_out_of_range(
    day: date | None, code: str
) -> None:
    with pytest.raises(Refused) as refused:
        check_reconfirm_until(day, today=date(2030, 1, 1), gig_date=GIG_DATE)

    assert refused.value.code == code


@pytest.mark.parametrize(
    ("day", "ends"),
    [
        # Winter, an hour ahead of UTC.
        (date(2030, 1, 17), datetime(2030, 1, 17, 23, tzinfo=UTC)),
        # Summer, two hours ahead.
        (date(2030, 7, 17), datetime(2030, 7, 17, 22, tzinfo=UTC)),
    ],
)
def test_the_last_day_to_reconfirm_ends_at_midnight_at_the_venue(
    day: date, ends: datetime
) -> None:
    assert reconfirm_deadline(day, MADRID) == ends


def test_the_last_day_to_reconfirm_is_the_one_its_deadline_ends() -> None:
    deadline = reconfirm_deadline(date(2030, 1, 17), MADRID)

    assert reconfirm_until(deadline, MADRID) == date(2030, 1, 17)


def test_a_deadline_not_at_midnight_ends_the_day_it_falls_on_at_the_venue() -> None:
    # Half past midnight of the 18th at the venue, still the 17th in UTC.
    deadline = datetime(2030, 1, 17, 23, 30, tzinfo=UTC)

    assert reconfirm_until(deadline, MADRID) == date(2030, 1, 18)


@pytest.mark.parametrize(
    ("deal", "delivery", "pickup", "expected"),
    [
        # A first change of one time: it was the reconfirmed one.
        (AT_FIVE, time(16, 30), time(0, 30), TimesBefore(time(17, 0), None)),
        (AT_FIVE, time(17, 0), time(1, 0), TimesBefore(None, time(0, 30))),
        (AT_FIVE, time(16, 30), time(1, 0), TimesBefore(time(17, 0), time(0, 30))),
        # A second one: it is still the reconfirmed one.
        (CHANGED, time(16, 0), time(0, 30), TimesBefore(time(17, 0), None)),
        # The other time changes later: both are to be reconfirmed.
        (CHANGED, time(16, 30), time(1, 0), TimesBefore(time(17, 0), time(0, 30))),
        # One goes back to the reconfirmed time and the other changes.
        (CHANGED, time(17, 0), time(1, 0), TimesBefore(None, time(0, 30))),
        # Nothing changes, reconfirmed or not.
        (AT_FIVE, time(17, 0), time(0, 30), None),
        (CHANGED, time(16, 30), time(0, 30), None),
        # Back to the reconfirmed times: nothing to reconfirm.
        (CHANGED, time(17, 0), time(0, 30), None),
        # Never reconfirmed: the other email.
        (
            replace(TIMES_SET, delivery_time=time(17, 0)),
            time(16, 30),
            time(0, 30),
            None,
        ),
        # Reconfirmed before the deal kept its times: nothing to say it was.
        (RECONFIRMED, time(16, 30), time(0, 30), None),
    ],
)
def test_the_change_of_the_times_to_tell(
    deal: Deal, delivery: time, pickup: time, expected: TimesBefore | None
) -> None:
    assert change_to_tell(deal, delivery, pickup) == expected


def test_reconfirms_the_times_that_were_read() -> None:
    check_times_seen(AT_FIVE, time(17, 0), time(0, 30))


@pytest.mark.parametrize(
    ("delivery", "pickup"), [(time(16, 30), time(0, 30)), (time(17, 0), time(1, 0))]
)
def test_refuses_to_reconfirm_times_other_than_the_ones_there_are(
    delivery: time, pickup: time
) -> None:
    with pytest.raises(Refused) as refused:
        check_times_seen(AT_FIVE, delivery, pickup)

    assert refused.value.code == "times_changed"


@pytest.mark.parametrize(
    ("who", "reasons"),
    [
        (Who.SUPPLIER, [Reason.NOT_PAID]),
        (Who.SUPPLIER, [Reason.NOT_PAID, Reason.PIECE_RETURNED_DAMAGED]),
        (Who.SUPPLIER, [Reason.NOT_ON_TIME, Reason.OTHER]),
        # Every one of the list: the whole of it went wrong.
        (
            Who.SUPPLIER,
            [
                Reason.NOT_PAID,
                Reason.PIECE_RETURNED_DAMAGED,
                Reason.NOT_ON_TIME,
                Reason.OTHER,
            ],
        ),
        (Who.ORGANIZER, [Reason.PIECE_NOT_BROUGHT]),
        (Who.ORGANIZER, [Reason.ARRIVED_LATE, Reason.PIECE_NOT_WORKING]),
        (Who.ORGANIZER, [Reason.PIECE_NOT_AS_DESCRIBED, Reason.OTHER]),
        (
            Who.ORGANIZER,
            [
                Reason.PIECE_NOT_BROUGHT,
                Reason.ARRIVED_LATE,
                Reason.PIECE_NOT_AS_DESCRIBED,
                Reason.PIECE_NOT_WORKING,
                Reason.OTHER,
            ],
        ),
    ],
)
def test_a_failed_outcome_takes_one_or_more_reasons_of_the_list_of_whoever_marks_it(
    who: Who, reasons: list[Reason]
) -> None:
    check_reasons(who, Outcome.FAILED, reasons)


@pytest.mark.parametrize("who", [Who.SUPPLIER, Who.ORGANIZER])
def test_a_fulfilled_outcome_takes_no_reasons(who: Who) -> None:
    check_reasons(who, Outcome.FULFILLED, [])


@pytest.mark.parametrize("who", [Who.SUPPLIER, Who.ORGANIZER])
def test_refuses_a_failed_outcome_without_a_reason(who: Who) -> None:
    with pytest.raises(Refused) as refused:
        check_reasons(who, Outcome.FAILED, [])

    assert refused.value.code == "outcome_reasons_missing"


@pytest.mark.parametrize("who", [Who.SUPPLIER, Who.ORGANIZER])
def test_refuses_reasons_with_a_fulfilled_outcome(who: Who) -> None:
    with pytest.raises(Refused) as refused:
        check_reasons(who, Outcome.FULFILLED, [Reason.OTHER])

    assert refused.value.code == "outcome_reasons_unexpected"


@pytest.mark.parametrize(
    ("who", "reasons"),
    [
        (Who.SUPPLIER, [Reason.ARRIVED_LATE]),
        (Who.SUPPLIER, [Reason.NOT_PAID, Reason.PIECE_NOT_BROUGHT]),
        (Who.SUPPLIER, [Reason.PIECE_NOT_WORKING]),
        (Who.ORGANIZER, [Reason.NOT_PAID]),
        (Who.ORGANIZER, [Reason.PIECE_NOT_BROUGHT, Reason.NOT_ON_TIME]),
        (Who.ORGANIZER, [Reason.PIECE_RETURNED_DAMAGED]),
    ],
)
def test_refuses_a_reason_that_is_not_in_the_list_of_whoever_marks_it(
    who: Who, reasons: list[Reason]
) -> None:
    with pytest.raises(Refused) as refused:
        check_reasons(who, Outcome.FAILED, reasons)

    assert refused.value.code == "outcome_reason_unknown"
