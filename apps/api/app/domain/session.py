from dataclasses import dataclass
from datetime import datetime, timedelta

SESSION_LIFETIME = timedelta(days=30)


@dataclass(frozen=True)
class Session:
    email: str
    last_used_at: datetime


def session_alive(session: Session, now: datetime) -> bool:
    """A session lasts 30 days from its last use."""
    return now < session.last_used_at + SESSION_LIFETIME
