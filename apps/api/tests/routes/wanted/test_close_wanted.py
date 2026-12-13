from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_closes_the_wanted(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    closed = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure"
    )

    assert closed.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "closed"
