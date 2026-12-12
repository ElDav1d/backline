from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.session import token_in


def test_opens_a_session_when_the_link_is_valid(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    token = token_in(outbox.last_to("organizer@example.test").body)

    confirmed = client.post("/sign-in/link", json={"token": token})

    assert confirmed.status_code == 204
    assert client.get("/session").json() == {"email": "organizer@example.test"}


def test_returns_400_when_the_link_is_used_a_second_time(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    token = token_in(outbox.last_to("organizer@example.test").body)
    client.post("/sign-in/link", json={"token": token})
    client.delete("/session")

    confirmed = client.post("/sign-in/link", json={"token": token})

    assert confirmed.status_code == 400
    assert confirmed.json() == {"code": "link_expired"}
    assert client.get("/session").status_code == 401


def test_returns_400_when_the_link_is_used_after_10_minutes(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    token = token_in(outbox.last_to("organizer@example.test").body)

    clock.advance(minutes=10)
    confirmed = client.post("/sign-in/link", json={"token": token})

    assert confirmed.status_code == 400
    assert confirmed.json() == {"code": "link_expired"}
    assert client.get("/session").status_code == 401
