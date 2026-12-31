"""PROTOTYPE (#563). Each test registers an address of its own: the accounts
are not emptied between tests."""

from fastapi.testclient import TestClient


def register(client: TestClient, email: str) -> None:
    client.post(
        "/prototype/accounts",
        json={
            "email": email,
            "password": "a-long-password",
            "name": "Organizer A",
            "role": "organizer",
        },
    )
    client.delete("/session")


def test_opens_a_session_when_the_password_is_right(client: TestClient) -> None:
    register(client, "enters@example.test")

    entered = client.post(
        "/prototype/account-session",
        json={"email": "Enters@example.test", "password": "a-long-password"},
    )

    assert entered.status_code == 204
    assert client.get("/session").json() == {"email": "enters@example.test"}


def test_returns_400_when_the_password_is_wrong(client: TestClient) -> None:
    register(client, "enters-wrong@example.test")

    entered = client.post(
        "/prototype/account-session",
        json={"email": "enters-wrong@example.test", "password": "another-password"},
    )

    assert entered.status_code == 400
    assert entered.json() == {"code": "wrong_email_or_password"}
    assert client.get("/session").status_code == 401


def test_returns_the_same_400_when_the_address_has_no_account(
    client: TestClient,
) -> None:
    entered = client.post(
        "/prototype/account-session",
        json={"email": "nobody@example.test", "password": "a-long-password"},
    )

    assert entered.status_code == 400
    assert entered.json() == {"code": "wrong_email_or_password"}
    assert client.get("/session").status_code == 401


def test_returns_400_when_the_account_was_opened_with_google(
    client: TestClient,
) -> None:
    client.post(
        "/prototype/google-session",
        json={
            "email": "enters-google@example.test",
            "name": "Organizer B",
            "role": "organizer",
        },
    )
    client.delete("/session")

    entered = client.post(
        "/prototype/account-session",
        json={"email": "enters-google@example.test", "password": "a-long-password"},
    )

    assert entered.status_code == 400
    assert client.get("/session").status_code == 401
