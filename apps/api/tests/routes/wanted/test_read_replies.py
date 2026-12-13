from fastapi.testclient import TestClient

from tests.builders import WantedBuilder


def test_returns_the_replies_without_the_address_of_whoever_replied(
    client: TestClient,
) -> None:
    saved = WantedBuilder().replied_by("replier@example.test").save()

    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )

    assert read.status_code == 200
    assert read.json() == {
        "replies": [{"id": saved.replies[0].id}],
        "actions": ["read_wanted", "reply", "read_replies"],
    }
