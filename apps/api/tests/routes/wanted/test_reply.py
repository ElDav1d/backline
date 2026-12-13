from fastapi.testclient import TestClient

from tests.builders import WantedBuilder


def test_the_wanted_has_a_reply_once_someone_replies(client: TestClient) -> None:
    saved = WantedBuilder().save()

    replied = client.post(
        f"/wanted/{saved.wanted.id}/replies", json={"email": "replier@example.test"}
    )

    assert replied.status_code == 200
    read = client.get(f"/wanted/{saved.wanted.id}")
    assert read.json()["state"] == "replied"
