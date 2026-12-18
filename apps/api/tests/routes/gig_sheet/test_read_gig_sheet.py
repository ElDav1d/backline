from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder
from tests.session import sign_in


def test_returns_the_gig_sheet_with_what_its_organizer_may_do(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_band("Band A")
        .with_piece("drum_kit")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    assert read.status_code == 200
    assert read.json()["link"] == saved.gig_sheet.link
    assert read.json()["gig_date"] == "2030-02-01"
    assert read.json()["bands"] == [{"id": saved.bands[0].id, "name": "Band A"}]
    assert read.json()["pieces"] == [
        {
            "id": saved.pieces[0].id,
            "name": "drum_kit",
            "provided_by": None,
            "band": None,
            "specs": None,
            "decisions": [],
        }
    ]
    assert read.json()["actions"] == [
        "read_gig_sheet",
        "edit_gig_sheet",
        "edit_piece",
        "set_who_provides",
        "say_accepts_shared_or_brings_own",
        "copy_gig_sheet",
        "publish_wanted",
    ]


def test_returns_what_whoever_has_only_the_link_may_do(client: TestClient) -> None:
    saved = GigSheetBuilder().save()

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    assert read.json()["actions"] == [
        "read_gig_sheet",
        "edit_piece",
        "set_who_provides",
        "say_accepts_shared_or_brings_own",
    ]


def test_returns_404_when_the_link_opens_no_gig_sheet(client: TestClient) -> None:
    GigSheetBuilder().save()

    read = client.get("/gig-sheets/1")

    assert read.status_code == 404
    assert read.json() == {"code": "gig_sheet_not_found"}
