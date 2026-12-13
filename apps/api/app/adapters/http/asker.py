"""Who asks: the address of their session, if they have one. Every operation
on a gig sheet, a wanted or a deal can be asked without one, and the
permissions decide what that allows."""

from typing import Annotated

from fastapi import Depends, Request

from app.adapters.http.dependencies import get_clock, get_session_repository
from app.adapters.http.session_cookie import SESSION_COOKIE
from app.application import session
from app.application.ports import Clock, SessionRepository


def get_email(
    request: Request,
    sessions: Annotated[SessionRepository, Depends(get_session_repository)],
    clock: Annotated[Clock, Depends(get_clock)],
) -> str | None:
    return session.identify(
        request.cookies.get(SESSION_COOKIE), sessions=sessions, clock=clock
    )


Email = Annotated[str | None, Depends(get_email)]
