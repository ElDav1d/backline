"""What the API sends to Sentry when a request fails, with a DSN made up and a
transport that sends nothing: everything that would have left is read back."""

from collections.abc import Iterator

import pytest
import sentry_sdk
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sentry_sdk.envelope import Envelope
from sentry_sdk.transport import Transport

from app.adapters import error_reports
from app.adapters.http.errors import answer_errors_with_their_code
from app.main import app

DSN = "https://made-up@example.test/1"
COMMIT = "0123456789abcdef0123456789abcdef01234567"

PERSONAL = (
    "ana@example.test",
    "600123123",
    "Organizer A",
    "203.0.113.7",
    "session-token-9f3b",
    "link-of-the-sheet-x7q",
)


class Kept(Transport):
    def __init__(self) -> None:
        super().__init__()
        self.sent: list[str] = []

    def capture_envelope(self, envelope: Envelope) -> None:
        self.sent.append(envelope.serialize().decode())


@pytest.fixture
def stop_reporting() -> Iterator[None]:
    yield
    sentry_sdk.get_client().close()
    sentry_sdk.get_global_scope().set_client(None)


def failing_api() -> FastAPI:
    """The API's way of answering errors, with a route that fails holding
    every kind of personal data: in its address, its headers, its variables,
    its message and what the SDK was told about the request."""
    app = FastAPI()
    answer_errors_with_their_code(app)

    @app.get("/gig-sheets/{link}")
    def read_gig_sheet(link: str) -> None:
        email, phone, name, address, token, _ = PERSONAL
        sentry_sdk.set_user({"email": email, "username": name, "ip_address": address})
        sentry_sdk.set_extra("phone", phone)
        sentry_sdk.set_tag("token", token)
        sentry_sdk.set_context("body", {"name": name})
        sentry_sdk.add_breadcrumb(message=f"read /gig-sheets/{link}")
        try:
            raise KeyError(f"{email} {phone}")
        except KeyError as error:
            raise ValueError(f"{name} {address} {token} {link}") from error

    return app


def ask_the_failing_api() -> int:
    email, *_, token, link = PERSONAL
    client = TestClient(failing_api(), raise_server_exceptions=False)
    client.cookies.set("session", token)
    answer = client.get(
        f"/gig-sheets/{link}?token={token}&email={email}",
        headers={"X-Forwarded-For": PERSONAL[3]},
    )
    sentry_sdk.flush()
    return answer.status_code


def test_an_uncaught_exception_is_sent_without_personal_data(
    stop_reporting: None,
) -> None:
    sentry = Kept()
    error_reports.start(
        {"SENTRY_DSN": DSN, "RENDER_GIT_COMMIT": COMMIT}, transport=sentry
    )

    assert ask_the_failing_api() == 500

    [sent] = sentry.sent
    assert f'"release":"{COMMIT}"' in sent
    assert '"type":"ValueError"' in sent
    assert '"type":"KeyError"' in sent
    assert '"function":"read_gig_sheet"' in sent
    assert '"url":"/gig-sheets/{link}"' in sent
    for data in PERSONAL:
        assert data not in sent
    assert '"type":"transaction"' not in sent


def test_without_a_dsn_nothing_is_sent(stop_reporting: None) -> None:
    sentry = Kept()
    error_reports.start({"RENDER_GIT_COMMIT": COMMIT}, transport=sentry)

    assert ask_the_failing_api() == 500

    assert sentry.sent == []


def test_the_api_as_it_starts_sends_its_uncaught_exceptions(
    sentry_received: list[str],
) -> None:
    with TestClient(app, raise_server_exceptions=False) as client:
        assert client.get("/health").status_code == 500
        sentry_sdk.flush()

    [sent] = sentry_received
    assert '"type":"OperationalError"' in sent
    assert '"url":"/health"' in sent
