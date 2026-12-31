import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.routing import APIRoute

from app.adapters import error_reports
from app.adapters.http import (
    deal,
    gig_sheet,
    health,
    prototype,
    session,
    sign_in,
    wanted,
)
from app.adapters.http.dependencies import get_mailer, get_secure_cookies
from app.adapters.http.errors import answer_errors_with_their_code


def operation_id(route: APIRoute) -> str:
    # The operation in the contract is named as its function, and its tests
    # file after it: `read_health` is `routes/health/test_read_health.py`.
    return route.name


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    error_reports.start(os.environ)
    # In the deployment a missing mail configuration stops the start, not the
    # first sign-in. Locally and in the tests it fails when the first email is
    # sent.
    if get_secure_cookies():
        get_mailer()
    yield


app = FastAPI(
    title="backline", generate_unique_id_function=operation_id, lifespan=lifespan
)
answer_errors_with_their_code(app)
app.include_router(health.router)
app.include_router(sign_in.router)
app.include_router(session.router)
app.include_router(gig_sheet.router)
app.include_router(wanted.router)
app.include_router(deal.router)
# PROTOTYPE (#563), not to be merged.
app.include_router(prototype.router)
