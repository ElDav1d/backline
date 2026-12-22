"""How a test opens the deal as whoever was chosen: with the link of the email
that tells them, as a person would."""

import re
from typing import Any

from fastapi.testclient import TestClient

from app.adapters.email import Outbox


def deal_link_in(body: str) -> tuple[int, str]:
    """The deal and the token of the link of a "you have been chosen" email."""
    found = re.search(r"/tratos/(\d+)\?token=([\w-]+)", body)
    assert found is not None, "The email carries no link to a deal"
    return int(found.group(1)), found.group(2)


def open_deal_link(client: TestClient, outbox: Outbox, email: str) -> Any:
    """Opens the link of the latest email sent to `email`."""
    deal_id, token = deal_link_in(outbox.last_to(email).body)
    return client.post(f"/deals/{deal_id}/link", json={"token": token})
