"""The city of a gig, as whoever organizes wrote it on the gig sheet."""

import re
import unicodedata


def city_key(written: str) -> str | None:
    """What tells a city from another, however each one was written: with no
    accents, in lower case and with one hyphen for each run of anything that is
    not a letter or a digit. It is also what goes in the address of its board.
    `None` when nothing is left. Other names of the same city are other
    cities."""
    plain = "".join(
        char
        for char in unicodedata.normalize("NFD", written)
        if not unicodedata.combining(char)
    )
    return re.sub(r"[\W_]+", "-", plain.lower()).strip("-") or None
