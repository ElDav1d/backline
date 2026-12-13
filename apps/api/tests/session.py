"""How a test gets a session: through the real flow, as a person would."""

import re

from fastapi.testclient import TestClient

from app.adapters.email import Outbox


def code_in(body: str) -> str:
    """The 6-digit code of a sign-in email."""
    found = re.search(r"\b(\d{6})\b", body)
    assert found is not None, "The email carries no 6-digit code"
    return found.group(1)


def token_in(body: str) -> str:
    """The token of the link of a sign-in email."""
    found = re.search(r"[?&]token=([\w-]+)", body)
    assert found is not None, "The email carries no sign-in link"
    return found.group(1)


def sign_in(client: TestClient, outbox: Outbox, email: str) -> None:
    client.post("/sign-in", json={"email": email})
    code = code_in(outbox.last_to(email).body)
    client.post("/sign-in/code", json={"email": email, "code": code})
