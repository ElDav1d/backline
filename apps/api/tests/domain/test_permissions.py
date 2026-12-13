import pytest

from app.domain.permissions import Who, who_asks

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
