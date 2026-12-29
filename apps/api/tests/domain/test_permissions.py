import pytest

from app.domain.permissions import Action, State, Who, is_allowed, who_asks

ORGANIZER = "organizer@example.test"
SUPPLIER = "supplier@example.test"


@pytest.mark.parametrize(
    ("email", "through_link", "reply_author", "deal_closed", "expected"),
    [
        (None, False, None, False, {Who.ANYONE}),
        (None, True, None, False, {Who.SHEET_LINK}),
        ("band@example.test", True, None, False, {Who.SHEET_LINK}),
        ("band@example.test", False, SUPPLIER, False, {Who.ANYONE}),
        (ORGANIZER, False, None, False, {Who.ORGANIZER}),
        (ORGANIZER, True, None, False, {Who.ORGANIZER}),
        (SUPPLIER, False, SUPPLIER, False, {Who.REPLIER}),
        (SUPPLIER, False, SUPPLIER, True, {Who.SUPPLIER}),
        (SUPPLIER, True, SUPPLIER, True, {Who.SHEET_LINK, Who.SUPPLIER}),
        (ORGANIZER, False, ORGANIZER, True, {Who.ORGANIZER, Who.SUPPLIER}),
        (None, False, SUPPLIER, True, {Who.ANYONE}),
    ],
)
def test_whoever_asks_is_everyone_they_are_or_else_anyone(
    email: str | None,
    through_link: bool,
    reply_author: str | None,
    deal_closed: bool,
    expected: set[Who],
) -> None:
    assert (
        who_asks(
            email=email,
            organizer=ORGANIZER,
            through_link=through_link,
            reply_author=reply_author,
            deal_closed=deal_closed,
        )
        == expected
    )


@pytest.mark.parametrize("state", list(State))
@pytest.mark.parametrize(
    ("who", "action", "allowed"),
    [
        (
            Who.ORGANIZER,
            Action.SET_WHO_PROVIDES,
            {
                State.NO_WANTED,
                State.OPEN,
                State.REPLIED,
                State.CHOSEN,
                State.EXPIRED,
                State.CLOSED,
            },
        ),
        (
            Who.SHEET_LINK,
            Action.SET_WHO_PROVIDES,
            {State.NO_WANTED, State.EXPIRED, State.CLOSED},
        ),
        (
            Who.ORGANIZER,
            Action.PUBLISH_WANTED,
            {State.NO_WANTED, State.EXPIRED, State.CLOSED},
        ),
        (Who.SHEET_LINK, Action.PUBLISH_WANTED, set()),
        (Who.REPLIER, Action.SET_WHO_PROVIDES, set()),
        (Who.SUPPLIER, Action.PUBLISH_WANTED, set()),
        (Who.ANYONE, Action.SET_WHO_PROVIDES, set()),
    ],
)
def test_who_provides_a_piece_and_publishing_go_by_the_state_of_its_wanted(
    who: Who, action: Action, allowed: set[State], state: State
) -> None:
    assert is_allowed(who, action, state) == (state in allowed)


@pytest.mark.parametrize("state", list(State))
@pytest.mark.parametrize(
    ("who", "allowed"),
    [
        (Who.REPLIER, {State.CHOSEN}),
        (Who.ORGANIZER, set()),
        (Who.SHEET_LINK, set()),
        (Who.SUPPLIER, set()),
        (Who.ANYONE, set()),
    ],
)
def test_only_the_chosen_replier_says_they_cannot_bring_it_before_accepting(
    who: Who, allowed: set[State], state: State
) -> None:
    assert is_allowed(who, Action.DECLINE_DEAL, state) == (state in allowed)
