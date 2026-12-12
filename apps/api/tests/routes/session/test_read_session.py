from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.session import sign_in


def test_returns_the_address_of_whoever_signed_in(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    read = client.get("/session")

    assert read.status_code == 200
    assert read.json() == {"email": "organizer@example.test"}


def test_returns_401_when_nobody_has_signed_in(client: TestClient) -> None:
    read = client.get("/session")

    assert read.status_code == 401
    assert read.json() == {"code": "not_signed_in"}


def test_returns_401_when_30_days_have_passed_since_the_last_use(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    clock.advance(days=30)
    read = client.get("/session")

    assert read.status_code == 401
    assert read.json() == {"code": "not_signed_in"}


def test_keeps_the_session_open_while_it_is_used_within_30_days(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    sign_in(client, outbox, "organizer@example.test")
    clock.advance(days=29)
    client.get("/session")

    clock.advance(days=29)
    read = client.get("/session")

    assert read.status_code == 200
