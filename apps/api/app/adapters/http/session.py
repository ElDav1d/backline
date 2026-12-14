from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel

from app.adapters.http.dependencies import get_clock, get_session_repository
from app.adapters.http.errors import errors
from app.adapters.http.session_cookie import (
    SESSION_COOKIE,
    SecureCookies,
    forget_session,
    keep_session,
)
from app.application import session
from app.application.ports import Clock, SessionRepository

router = APIRouter(tags=["session"])


class SessionResponse(BaseModel):
    email: str


@router.get("/session", responses=errors(401))
def read_session(
    request: Request,
    response: Response,
    secure: SecureCookies,
    sessions: Annotated[SessionRepository, Depends(get_session_repository)],
    clock: Annotated[Clock, Depends(get_clock)],
) -> SessionResponse:
    token = request.cookies.get(SESSION_COOKIE)
    found = session.read_session(token, sessions=sessions, clock=clock)
    assert token is not None
    # Using the session moves its end, and the cookie's with it.
    keep_session(response, token, secure=secure)
    return SessionResponse(email=found.email)


@router.delete("/session", status_code=204)
def close_session(
    request: Request,
    response: Response,
    secure: SecureCookies,
    sessions: Annotated[SessionRepository, Depends(get_session_repository)],
) -> None:
    session.close_session(request.cookies.get(SESSION_COOKIE), sessions=sessions)
    forget_session(response, secure=secure)
