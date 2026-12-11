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


def may_ask_for_code(*, for_address: int, from_origin: int) -> bool:
    """Whether one more code may be sent, given how many were asked for in the
    window for the same address and from the same origin."""
    return for_address < CODES_PER_ADDRESS and from_origin < CODES_PER_ORIGIN


def code_usable(code: SignInCode, now: datetime) -> bool:
    """A code, and the link sent with it, are worth one use, within their
    lifetime and while attempts are left."""
    return (
        code.used_at is None
        and code.attempts < CODE_ATTEMPTS
        and now < code.created_at + CODE_LIFETIME
    )
