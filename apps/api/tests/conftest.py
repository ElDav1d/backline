"""The only conftest.py of the server's tests. It is protected.

What it offers a test: `client`, `clock`, `outbox`, `web_proxy_secret`,
`empty_web_proxy_secret`, `secure_cookies`, `deadline_notice_secret` and
`empty_deadline_notice_secret`. What it does on its own: applies the
migrations once per session to a database of this working copy, empties its
tables before each test, and starts each test without `WEB_PROXY_SECRET`,
`SECURE_COOKIES`, `DEADLINE_NOTICE_SECRET` nor `SENTRY_DSN`.
"""

from collections.abc import Iterator
from datetime import UTC, datetime

import psycopg
import pytest
from fastapi.testclient import TestClient
from psycopg import sql

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.adapters.http.dependencies import get_clock, get_database_url, get_mailer
from app.main import app
from tools.database import database_name, drop_database, recreate_database, upgrade


@pytest.fixture(scope="session")
def database_url() -> Iterator[str]:
    name = database_name("tests")
    url = recreate_database(name)
    upgrade(url)
    yield url
    drop_database(name)


@pytest.fixture(autouse=True)
def empty_tables(database_url: str) -> None:
    with psycopg.connect(database_url) as connection:
        tables = [
            sql.Identifier(row[0])
            for row in connection.execute(
                "select tablename from pg_tables"
                " where schemaname = 'public' and tablename <> 'alembic_version'"
            )
        ]
        if tables:
            connection.execute(
                sql.SQL("truncate {} restart identity cascade").format(
                    sql.SQL(", ").join(tables)
                )
            )


@pytest.fixture(autouse=True)
def no_proxy_secret_nor_secure_cookies(monkeypatch: pytest.MonkeyPatch) -> None:
    """Whatever the terminal exports, a test starts without the web's secret,
    without the deadline notices' secret, without secure cookies and without
    where to report errors, as the API runs locally."""
    monkeypatch.delenv("WEB_PROXY_SECRET", raising=False)
    monkeypatch.delenv("DEADLINE_NOTICE_SECRET", raising=False)
    monkeypatch.delenv("SECURE_COOKIES", raising=False)
    monkeypatch.delenv("SENTRY_DSN", raising=False)


@pytest.fixture
def clock() -> FixedClock:
    return FixedClock(datetime(2030, 1, 1, 12, 0, tzinfo=UTC))


@pytest.fixture
def outbox() -> Outbox:
    return Outbox()


@pytest.fixture
def client(
    database_url: str, clock: FixedClock, outbox: Outbox
) -> Iterator[TestClient]:
    app.dependency_overrides[get_database_url] = lambda: database_url
    app.dependency_overrides[get_clock] = lambda: clock
    app.dependency_overrides[get_mailer] = lambda: outbox
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def web_proxy_secret(monkeypatch: pytest.MonkeyPatch) -> str:
    """The API shares this secret with the web. The test sends it, or not."""
    secret = "web-proxy-secret-of-the-tests"
    monkeypatch.setenv("WEB_PROXY_SECRET", secret)
    return secret


@pytest.fixture
def empty_web_proxy_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    """The deployment has the variable of the web's secret, with no value."""
    monkeypatch.setenv("WEB_PROXY_SECRET", "")


@pytest.fixture
def deadline_notice_secret(monkeypatch: pytest.MonkeyPatch) -> str:
    """The scheduled flow shares this secret with the API. The test sends it,
    or not."""
    secret = "deadline-notice-secret-of-the-tests"
    monkeypatch.setenv("DEADLINE_NOTICE_SECRET", secret)
    return secret


@pytest.fixture
def empty_deadline_notice_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    """The deployment has the variable of the deadline notices' secret, with
    no value."""
    monkeypatch.setenv("DEADLINE_NOTICE_SECRET", "")


@pytest.fixture
def secure_cookies(monkeypatch: pytest.MonkeyPatch, client: TestClient) -> None:
    """The API marks the session cookie `Secure`, as in the deployment, and
    `client` goes over https so that it sends the cookie back."""
    monkeypatch.setenv("SECURE_COOKIES", "true")
    client.base_url = client.base_url.copy_with(scheme="https")
