"""Where FastAPI mounts each port on its adapter.

The tests replace the database address, the clock and the mailer here, and
only from the root conftest.py.
"""

import os
from collections.abc import Iterator
from typing import Annotated

import psycopg
from fastapi import Depends

from app.adapters.clock import SystemClock
from app.adapters.email import SmtpMailer
from app.adapters.postgres.health_repository import PostgresHealthRepository
from app.adapters.postgres.session_repository import PostgresSessionRepository
from app.adapters.postgres.sign_in_code_repository import (
    PostgresSignInCodeRepository,
)
from app.application.ports import (
    Clock,
    HealthRepository,
    Mailer,
    SessionRepository,
    SignInCodeRepository,
)
from app.domain.refusal import Refused


def get_database_url() -> str:
    return os.environ["DATABASE_URL"]


def get_connection(
    database_url: Annotated[str, Depends(get_database_url)],
) -> Iterator[psycopg.Connection]:
    with psycopg.connect(database_url) as connection:
        try:
            yield connection
        except Refused:
            # A refusal is an answer, not a failure: what the operation wrote
            # before refusing, such as a wrong attempt, stays. The rule is in
            # docs/agents/server.md.
            connection.commit()
            raise


def get_clock() -> Clock:
    return SystemClock()


def get_mailer() -> Mailer:
    return SmtpMailer()


def get_web_url() -> str:
    """Where the web lives, for the links in the emails."""
    return os.environ.get("WEB_URL", "http://localhost:3000")


# Each operation's transaction ends before its answer leaves, not after: by
# default FastAPI closes a dependency once the answer is sent, so the browser
# could get a session cookie before its session is saved, or one whose save
# then fails.
Connection = Annotated[psycopg.Connection, Depends(get_connection, scope="function")]


def get_health_repository(
    connection: Connection,
) -> HealthRepository:
    return PostgresHealthRepository(connection)


def get_sign_in_code_repository(
    connection: Connection,
) -> SignInCodeRepository:
    return PostgresSignInCodeRepository(connection)


def get_session_repository(
    connection: Connection,
) -> SessionRepository:
    return PostgresSessionRepository(connection)
