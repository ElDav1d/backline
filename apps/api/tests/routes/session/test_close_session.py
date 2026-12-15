from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.session import sign_in


def test_closes_the_session_even_for_a_copy_of_its_cookie(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")
    cookie = client.cookies["session"]

    closed = client.delete("/session")
    # The browser forgets the cookie; the server must forget it too.
    client.cookies.set("session", cookie)

    assert closed.status_code == 204
    assert client.get("/session").status_code == 401


def test_forgets_the_cookie_as_secure_in_the_deployment(
    client: TestClient, outbox: Outbox, secure_cookies: None
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    # Over http: Secure has to come from the configuration, not from how the
    # request arrived.
    closed = client.delete("http://testserver/session")

    assert "secure" in closed.headers["set-cookie"].lower()
    assert client.get("/session").status_code == 401
