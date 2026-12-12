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
