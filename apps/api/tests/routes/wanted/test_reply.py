from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import WantedBuilder
from tests.session import sign_in


def test_the_wanted_has_a_reply_once_someone_replies(
    client: TestClient, outbox: Outbox
) -> None:
    saved = WantedBuilder().save()

    replied = client.post(
        f"/wanted/{saved.wanted.id}/replies", json={"email": "replier@example.test"}
    )

    assert replied.status_code == 200
    sign_in(client, outbox, "organizer@example.test")
    read = client.get(f"/wanted/{saved.wanted.id}")
    assert read.json()["state"] == "replied"
