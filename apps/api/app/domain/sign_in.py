"""How a person proves that an email address is theirs: a 6-digit code and a
link, sent together, of which either is enough."""

from dataclasses import dataclass
from datetime import datetime, timedelta

CODE_LIFETIME = timedelta(minutes=10)
CODE_ATTEMPTS = 5

# The cap on asking for codes, so that nobody uses the product to send email
# to third parties.
CODE_WINDOW = timedelta(hours=1)
CODES_PER_ADDRESS = 5
CODES_PER_ORIGIN = 20

# How long the origin of whoever asked for a code is kept. Only the cap per
# origin reads it, and only for the last CODE_WINDOW.
ORIGIN_KEPT = timedelta(days=1)

# The cap on wrong attempts, so that nobody guesses a code by asking for new
# ones, each with its own attempts, day after day.
ATTEMPTS_WINDOW = timedelta(days=1)
FAILED_ATTEMPTS_PER_ADDRESS = 10


@dataclass(frozen=True)
class SignInCode:
    id: int
    email: str
    code_digest: str
    created_at: datetime
    attempts: int
    used_at: datetime | None


def normalize_email(email: str) -> str:
    return email.lower()


def codes_counted_since(now: datetime) -> datetime:
    return now - CODE_WINDOW


def origins_forgotten_before(now: datetime) -> datetime:
    return now - ORIGIN_KEPT


def may_ask_for_code(*, for_address: int, from_origin: int) -> bool:
    """Whether one more code may be sent, given how many were asked for in the
    window for the same address and from the same origin."""
    return for_address < CODES_PER_ADDRESS and from_origin < CODES_PER_ORIGIN


def attempts_counted_since(now: datetime) -> datetime:
    return now - ATTEMPTS_WINDOW


def may_try_code(*, failed_for_address: int) -> bool:
    """Whether one more code may be tried, given how many wrong attempts the
    address made in the window."""
    return failed_for_address < FAILED_ATTEMPTS_PER_ADDRESS


def attempts_left(code: SignInCode) -> int:
    """The tries a code has left once the current one has failed."""
    return CODE_ATTEMPTS - code.attempts - 1


def code_usable(code: SignInCode, now: datetime) -> bool:
    """A code, and the link sent with it, are worth one use, within their
    lifetime and while attempts are left."""
    return (
        code.used_at is None
        and code.attempts < CODE_ATTEMPTS
        and now < code.created_at + CODE_LIFETIME
    )


@dataclass(frozen=True)
class DealLink:
    """The link of a "you have been chosen" email: it proves `email` for the
    deal `deal_id` only. Once the wanted closes, its address is forgotten, and
    it still says what became of the deal."""

    email: str
    deal_id: int
