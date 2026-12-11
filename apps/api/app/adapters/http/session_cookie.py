from fastapi import Request, Response

from app.domain.session import SESSION_LIFETIME

SESSION_COOKIE = "session"


def keep_session(request: Request, response: Response, token: str) -> None:
    """Keeps the session in a cookie that no script of the browser can read,
    for as long as the session lasts from now."""
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(SESSION_LIFETIME.total_seconds()),
        httponly=True,
        samesite="lax",
        # Only over https, which a deployment behind a proxy must forward.
        secure=request.url.scheme == "https",
    )


def forget_session(request: Request, response: Response) -> None:
    response.delete_cookie(
        SESSION_COOKIE,
        httponly=True,
        samesite="lax",
        secure=request.url.scheme == "https",
    )
