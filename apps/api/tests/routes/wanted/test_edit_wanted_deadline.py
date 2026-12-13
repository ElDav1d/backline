from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_changes_the_deadline(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    edited = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/deadline",
        json={"deadline": "2030-01-25T12:00:00Z"},
    )

    assert edited.status_code == 200
    read = client.get(f"/wanted/{saved.wanted.id}")
    assert read.json()["deadline"] == "2030-01-25T12:00:00Z"
