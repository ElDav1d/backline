"""Where FastAPI mounts each port on its adapter.

The tests replace the database address, the clock and the mailer here, and
only from the root conftest.py.
"""

import os
from collections.abc import Iterator, Mapping
from typing import Annotated

import psycopg
from fastapi import Depends

from app.adapters.clock import SystemClock
from app.adapters.email import LogMailer, SmtpMailer
from app.adapters.postgres.account_repository import PostgresAccountRepository
from app.adapters.postgres.deal_repository import PostgresDealRepository
from app.adapters.postgres.fact_repository import PostgresFactRepository
from app.adapters.postgres.gig_sheet_repository import PostgresGigSheetRepository
from app.adapters.postgres.health_repository import PostgresHealthRepository
from app.adapters.postgres.session_repository import PostgresSessionRepository
from app.adapters.postgres.sign_in_code_repository import (
    PostgresSignInCodeRepository,
)
from app.adapters.postgres.wanted_repository import PostgresWantedRepository
from app.application import sign_in
from app.application.ports import (
    AccountRepository,
    Clock,
    DealRepository,
    FactRepository,
    GigSheetRepository,
    HealthRepository,
    Mailer,
    SessionRepository,
    SignInCodeRepository,
    WantedRepository,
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


class MailNotConfigured(Exception):
    """The API has no way to send its emails."""


def mailer_for(environment: Mapping[str, str]) -> Mailer:
    """The provider's SMTP, or the log, which has to be asked for: every code
    written there can be read by whoever sees the log, so it is only valid
    locally and in the tests, never in the deployment. Without either, the API
    does not start. It reads the variables it is given, not the process's."""
    if "SMTP_HOST" in environment:
        return SmtpMailer()
    if environment.get("MAIL_TO_LOG") == "true" and not secure_cookies_in(environment):
        return LogMailer()
    raise MailNotConfigured(
        "The API cannot send emails: SMTP_HOST (and SMTP_PORT, SMTP_USER,"
        " SMTP_PASSWORD and EMAIL_FROM) are missing. Locally, MAIL_TO_LOG=true"
        " writes them in the log."
    )


def get_mailer() -> Mailer:
    return mailer_for(os.environ)


def get_web_url() -> str:
    """Where the web lives, for the links in the emails."""
    return os.environ.get("WEB_URL", "http://localhost:3000")


def get_web_proxy_secret() -> str | None:
    """The secret the web shows when it forwards a request, so that the API
    believes the address it says the request comes from. Without it, the API
    believes no one."""
    return os.environ.get("WEB_PROXY_SECRET") or None


def get_deadline_notice_secret() -> str | None:
    """The secret the daily workflow shows when it asks for the deadline
    notices. Without it, nobody can ask."""
    return os.environ.get("DEADLINE_NOTICE_SECRET") or None


def get_secure_cookies() -> bool:
    """Whether the session cookie only travels over https. The deployment's
    image turns it on, and so does a test that asks for `secure_cookies`;
    locally the web is on http."""
    return secure_cookies_in(os.environ)


def secure_cookies_in(environment: Mapping[str, str]) -> bool:
    return environment.get("SECURE_COOKIES") == "true"


# Each operation's transaction ends before its answer leaves, not after: by
# default FastAPI closes a dependency once the answer is sent, so the browser
# could get a session cookie before its session is saved, or one whose save
# then fails.
Connection = Annotated[psycopg.Connection, Depends(get_connection, scope="function")]


def forget_old_origins(
    database_url: Annotated[str, Depends(get_database_url)],
    clock: Annotated[Clock, Depends(get_clock)],
) -> None:
    """Erases the old origins in a transaction of its own, committed before the
    route runs: a notice that fails must not bring them back."""
    with psycopg.connect(database_url) as connection:
        sign_in.forget_old_origins(
            codes=PostgresSignInCodeRepository(connection), clock=clock
        )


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


def get_gig_sheet_repository(connection: Connection) -> GigSheetRepository:
    return PostgresGigSheetRepository(connection)


def get_wanted_repository(connection: Connection) -> WantedRepository:
    return PostgresWantedRepository(connection)


def get_deal_repository(connection: Connection) -> DealRepository:
    return PostgresDealRepository(connection)


def get_fact_repository(connection: Connection) -> FactRepository:
    return PostgresFactRepository(connection)


def get_account_repository(connection: Connection) -> AccountRepository:
    """PROTOTYPE (#563), not to be merged."""
    return PostgresAccountRepository(connection)
