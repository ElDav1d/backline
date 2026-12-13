from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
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


def test_withdraws_the_choice_of_the_chosen_reply(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .with_supplier("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    client.post(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure")

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "choice_withdrawn"
    # Whoever was chosen can no longer read the deal (specs/permissions.csv,
    # replier and read_deal in choice_withdrawn), nor accept it.
    sign_in(client, outbox, "replier@example.test")
    assert client.get(f"/deals/{saved.deal.id}").status_code == 403
    accepted = client.post(f"/deals/{saved.deal.id}/acceptance")
    assert accepted.status_code == 403
    assert accepted.json() == {"code": "not_allowed"}
