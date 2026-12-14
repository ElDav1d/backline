"""Where a request comes from: the address of whoever uses the web.

The browser reaches the API through the web's proxy, so every request seems to
come from the proxy. The proxy says whose request it forwards in a header, and
the API believes it only when the same request carries the secret that the web
and the API share. Anyone can write that header: without the secret, the
origin is the address that reached the API.
"""

import hmac
from typing import Annotated

from fastapi import Depends, Request

from app.adapters.http.dependencies import get_web_proxy_secret

CLIENT_IP_HEADER = "x-web-client-ip"
PROXY_SECRET_HEADER = "x-web-proxy-secret"


def get_origin(
    request: Request,
    secret: Annotated[str | None, Depends(get_web_proxy_secret)],
) -> str:
    seen = request.client.host if request.client else "unknown"
    named = request.headers.get(CLIENT_IP_HEADER)
    shown = request.headers.get(PROXY_SECRET_HEADER)
    if secret is None or not named or shown is None:
        return seen
    if not hmac.compare_digest(shown.encode(), secret.encode()):
        return seen
    return named


Origin = Annotated[str, Depends(get_origin)]
