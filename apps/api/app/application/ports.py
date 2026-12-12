"""What the application needs from outside, declared as types."""

from dataclasses import dataclass
from datetime import datetime
from typing import Protocol

from app.domain.session import Session
from app.domain.sign_in import SignInCode


class HealthRepository(Protocol):
    def read_status(self) -> str: ...


class Clock(Protocol):
    def now(self) -> datetime: ...


@dataclass(frozen=True)
class Email:
    to: str
    subject: str
    body: str


class EmailNotSent(Exception):
    """The email provider did not take the email in time."""


class Mailer(Protocol):
    def send(self, email: Email) -> None:
        """Raises `EmailNotSent` when the provider does not answer in time."""
        ...


class SignInCodeRepository(Protocol):
    def add(
        self,
        *,
        email: str,
        origin: str,
        code_digest: str,
        link_digest: str,
        created_at: datetime,
    ) -> None: ...

    def lock_counts(self, *, email: str, origin: str) -> None:
        """Until the operation ends, no other one counts or adds codes for the
        address or from the origin."""
        ...

    def count_for_address(self, email: str, since: datetime) -> int: ...

    def count_from_origin(self, origin: str, since: datetime) -> int: ...

    def count_failed_attempts(self, email: str, since: datetime) -> int:
        """The wrong attempts on the address's codes sent since then."""
        ...

    def latest_for(self, email: str) -> SignInCode | None: ...

    def find_by_link(self, link_digest: str) -> SignInCode | None: ...

    def record_attempt(self, code_id: int) -> None: ...

    def mark_used(self, code_id: int, used_at: datetime) -> None: ...


class SessionRepository(Protocol):
    def add(self, token_digest: str, session: Session) -> None: ...

    def find(self, token_digest: str) -> Session | None: ...

    def touch(self, token_digest: str, last_used_at: datetime) -> None: ...

    def remove(self, token_digest: str) -> None: ...
