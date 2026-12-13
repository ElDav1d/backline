from app.application.ports import Clock, SessionRepository
from app.application.tokens import digest
from app.domain.refusal import Refused
from app.domain.session import Session, session_alive


def read_session(
    token: str | None, *, sessions: SessionRepository, clock: Clock
) -> Session:
    """The session the token opens. Reading it counts as a use."""
    if not token:
        raise Refused("not_signed_in")
    now = clock.now()
    found = sessions.find(digest(token))
    if found is None or not session_alive(found, now):
        raise Refused("not_signed_in")
    sessions.touch(digest(token), now)
    return Session(email=found.email, last_used_at=now)


def close_session(token: str | None, *, sessions: SessionRepository) -> None:
    if token:
        sessions.remove(digest(token))


def identify(
    token: str | None, *, sessions: SessionRepository, clock: Clock
) -> str | None:
    """The address of whoever asks, if they have a session. Nobody needs one
    to ask: what they may do depends on it."""
    try:
        return read_session(token, sessions=sessions, clock=clock).email
    except Refused:
        return None
