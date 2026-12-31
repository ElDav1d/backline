"""PROTOTYPE (#563). The entry with Google is simulated: it believes the
address it is told. Each test uses an address of its own."""

from fastapi.testclient import TestClient


def test_opens_an_account_and_a_session_the_first_time(client: TestClient) -> None:
    entered = client.post(
        "/prototype/google-session",
        json={
            "email": "google@example.test",
            "name": "Supplier A",
            "role": "supplier",
            "zone": "Bilbao",
        },
    )

    assert entered.status_code == 204
    read = client.get("/prototype/account").json()
    assert read["email"] == "google@example.test"
    assert read["role"] == "supplier"
    assert read["with_google"] is True


def test_keeps_the_account_that_was_already_there(client: TestClient) -> None:
    body = {"email": "google-again@example.test", "name": "Organizer A"}
    client.post("/prototype/google-session", json={**body, "role": "organizer"})
    client.delete("/session")

    client.post(
        "/prototype/google-session",
        json={**body, "role": "supplier", "zone": "Bilbao"},
    )

    assert client.get("/prototype/account").json()["role"] == "organizer"


def test_returns_403_in_the_deployment(
    client: TestClient, secure_cookies: None
) -> None:
    entered = client.post(
        "/prototype/google-session",
        json={
            "email": "google-deployed@example.test",
            "name": "Organizer B",
            "role": "organizer",
        },
    )

    assert entered.status_code == 403
    assert client.get("/session").status_code == 401
