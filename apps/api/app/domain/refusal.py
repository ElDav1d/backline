class Refused(Exception):
    """An operation that a rule does not allow. Its code is stable: whoever
    calls the API decides with it, and it is never renamed."""

    def __init__(self, code: str) -> None:
        super().__init__(code)
        self.code = code
