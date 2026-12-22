from fastapi.testclient import TestClient

from tests.builders import WantedBuilder


def test_returns_the_replies_without_the_address_of_whoever_replied(
    client: TestClient,
) -> None:
    saved = (
        WantedBuilder()
        .replied_by("replier@example.test", piece="combo", price="40.00")
        .save()
    )

    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )

    assert read.status_code == 200
    assert read.json()["replies"] == [
        {
            "id": saved.replies[0].id,
            "piece": "combo",
            "specs": "Modelo y medidas",
            "price": "40.00",
            "vouched": False,
        }
    ]
    assert read.json()["actions"] == ["read_wanted", "reply", "read_replies"]
    assert read.json()["chosen"] is None
    assert read.json()["declined"] == []
