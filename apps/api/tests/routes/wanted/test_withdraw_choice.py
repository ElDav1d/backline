from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_leaves_the_wanted_without_a_chosen_reply(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    withdrawn = client.delete(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    )

    assert withdrawn.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "replied"
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "choice_withdrawn"
