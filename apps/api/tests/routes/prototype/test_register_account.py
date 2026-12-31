"""PROTOTYPE (#563). The accounts are not emptied between tests: they live
outside the tables of the product, so each test registers an address of its
own."""

from fastapi.testclient import TestClient


def test_opens_the_account_and_a_session_with_it(client: TestClient) -> None:
    registered = client.post(
        "/prototype/accounts",
        json={
            "email": "registers@example.test",
            "password": "a-long-password",
            "name": "Organizer A",
            "role": "organizer",
        },
    )

    assert registered.status_code == 204
    read = client.get("/prototype/account").json()
    assert read["email"] == "registers@example.test"
    assert read["name"] == "Organizer A"
    assert read["role"] == "organizer"
    assert read["with_google"] is False


def test_keeps_the_zone_of_whoever_rents(client: TestClient) -> None:
    client.post(
        "/prototype/accounts",
        json={
            "email": "registers-with-zone@example.test",
            "password": "a-long-password",
            "name": "Supplier A",
            "role": "supplier",
            "zone": " Bilbao ",
        },
    )

    read = client.get("/prototype/account")

    assert read.json()["zone"] == "Bilbao"


def test_returns_409_when_the_address_already_has_an_account(
    client: TestClient,
) -> None:
    body = {
        "email": "registers-twice@example.test",
        "password": "a-long-password",
        "name": "Organizer B",
        "role": "organizer",
    }
    client.post("/prototype/accounts", json=body)

    again = client.post("/prototype/accounts", json={**body, "name": "Organizer C"})

    assert again.status_code == 409
    assert again.json() == {"code": "account_exists"}
    assert client.get("/prototype/account").json()["name"] == "Organizer B"


def test_returns_422_when_the_password_has_less_than_8_characters(
    client: TestClient,
) -> None:
    registered = client.post(
        "/prototype/accounts",
        json={
            "email": "registers-short@example.test",
            "password": "1234567",
            "name": "Organizer D",
            "role": "organizer",
        },
    )

    assert registered.status_code == 422
    assert registered.json() == {"code": "password_too_short"}
    assert client.get("/prototype/account").status_code == 401


def test_returns_422_when_whoever_rents_says_no_zone(client: TestClient) -> None:
    registered = client.post(
        "/prototype/accounts",
        json={
            "email": "registers-without-zone@example.test",
            "password": "a-long-password",
            "name": "Supplier B",
            "role": "supplier",
            "zone": " ",
        },
    )

    assert registered.status_code == 422
    assert registered.json() == {"code": "zone_missing"}
    assert client.get("/prototype/account").status_code == 401


def test_returns_403_in_the_deployment(
    client: TestClient, secure_cookies: None
) -> None:
    registered = client.post(
        "/prototype/accounts",
        json={
            "email": "registers-deployed@example.test",
            "password": "a-long-password",
            "name": "Organizer E",
            "role": "organizer",
        },
    )

    assert registered.status_code == 403
    assert client.get("/session").status_code == 401
