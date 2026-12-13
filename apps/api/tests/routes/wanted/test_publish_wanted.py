from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder
from tests.session import sign_in


def test_publishes_an_open_wanted_for_the_piece(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("amp_head")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    published = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces/{saved.pieces[0].id}/wanted",
        json={"deadline": "2030-01-20T18:00:00Z"},
    )

    assert published.status_code == 201
    client.cookies.clear()
    read = client.get(f"/wanted/{published.json()['id']}")
    assert read.json() == {
        "id": published.json()["id"],
        "name": "amp_head",
        "deadline": "2030-01-20T18:00:00Z",
        "state": "open",
        "actions": ["read_wanted", "reply"],
    }
