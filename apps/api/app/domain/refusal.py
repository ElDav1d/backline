from datetime import date


class Refused(Exception):
    """An operation that a rule does not allow. Its code is stable: whoever
    calls the API decides with it, and it is never renamed."""

    def __init__(self, code: str) -> None:
        super().__init__(code)
        self.code = code


class WrongCode(Refused):
    """A code that is not the one sent. It says how many tries the code has
    left."""

    def __init__(self, attempts_left: int) -> None:
        super().__init__("wrong_code")
        self.attempts_left = attempts_left


class DealGone(Refused):
    """A deal that its chosen replier may no longer read, because the choice
    was withdrawn, its wanted expired or they said they cannot bring the
    piece. It says which, with the day, the venue and the piece, which are
    public on the page of the wanted, and the name of whoever organizes only
    to whoever said they cannot bring it, who already knows it from the
    email."""

    def __init__(
        self,
        code: str,
        *,
        gig_date: date,
        venue: str | None,
        city: str | None,
        piece: str,
        specs: str | None,
        organizer_name: str | None,
    ) -> None:
        super().__init__(code)
        self.gig_date = gig_date
        self.venue = venue
        self.city = city
        self.piece = piece
        self.specs = specs
        self.organizer_name = organizer_name
