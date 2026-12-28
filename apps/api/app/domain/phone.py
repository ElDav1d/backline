"""The phone numbers the product takes: for now, only Spanish ones (question 72
of the plan)."""

import re

from app.domain.refusal import Refused

# 9 digits, with or without the prefix of Spain, apart with spaces or hyphens.
# The shape only: not which digit it starts with, as the phone of the example
# gigs is «000 000 000», nor whose it is. But without the prefix it does not
# start with «00» and another digit: that is a prefix, with too few digits
# after it.
_SPANISH = re.compile(
    r"(?:(?:\+34|0034)[\s-]*|(?!0[\s-]*0[\s-]*[1-9]))[0-9](?:[\s-]*[0-9]){8}"
)


def check_phone(phone: str) -> None:
    """Refuses a phone somebody writes that is not a Spanish number. One that
    is already kept is read as it is."""
    if _SPANISH.fullmatch(phone) is None:
        raise Refused("phone_not_valid")
