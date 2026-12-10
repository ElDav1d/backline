"""What the application needs from outside, declared as types."""

from dataclasses import dataclass
from datetime import datetime
from typing import Protocol


class HealthRepository(Protocol):
    def read_status(self) -> str: ...


class Clock(Protocol):
    def now(self) -> datetime: ...


@dataclass(frozen=True)
class Email:
    to: str
    subject: str
    body: str


class Mailer(Protocol):
    def send(self, email: Email) -> None: ...
