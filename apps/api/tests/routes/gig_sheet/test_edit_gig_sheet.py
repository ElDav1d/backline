from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder
from tests.session import sign_in


def test_changes_the_date_of_the_gig(client: TestClient, outbox: Outbox) -> None:
    saved = GigSheetBuilder().organized_by("organizer@example.test").save()
    sign_in(client, outbox, "organizer@example.test")

    edited = client.patch(
        f"/gig-sheets/{saved.gig_sheet.link}", json={"gig_date": "2030-03-15"}
    )

    assert edited.status_code == 200
    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    assert read.json()["gig_date"] == "2030-03-15"
