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


def test_returns_422_when_the_deadline_is_before_today_or_after_the_gig(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    path = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/deadline"

    before = client.put(path, json={"deadline": "2029-12-31T22:00:00Z"})
    after = client.put(path, json={"deadline": "2030-02-01T23:30:00Z"})

    for answer in (before, after):
        assert answer.status_code == 422
        assert answer.json() == {"code": "deadline_out_of_range"}
    read = client.get(f"/wanted/{saved.wanted.id}")
    assert read.json()["deadline"] == "2030-01-20T00:00:00Z"
