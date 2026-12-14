from typing import Annotated

from fastapi import Depends, Response

from app.adapters.http.dependencies import get_secure_cookies
from app.domain.session import SESSION_LIFETIME

SESSION_COOKIE = "session"

# Whether the cookie only travels over https is configuration, not how the
# request arrived: behind the web's proxy, the API is never reached over the
# https the browser used.
SecureCookies = Annotated[bool, Depends(get_secure_cookies)]


def keep_session(response: Response, token: str, *, secure: bool) -> None:
    """Keeps the session in a cookie that no script of the browser can read,
    for as long as the session lasts from now."""
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(SESSION_LIFETIME.total_seconds()),
        httponly=True,
        samesite="lax",
        secure=secure,
    )


def forget_session(response: Response, *, secure: bool) -> None:
    response.delete_cookie(
        SESSION_COOKIE,
        httponly=True,
        samesite="lax",
        secure=secure,
    )
