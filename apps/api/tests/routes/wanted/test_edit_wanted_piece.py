from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_changes_the_piece_the_wanted_asks_for(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    edited = client.patch(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}",
        json={"name": "amp_head"},
    )

    assert edited.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["piece"] == "amp_head"
