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
