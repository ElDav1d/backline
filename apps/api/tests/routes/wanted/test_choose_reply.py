from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_chooses_the_reply(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    chosen = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )

    assert chosen.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "chosen"


def test_withdraws_the_choice_of_the_reply_chosen_before(
    client: TestClient, outbox: Outbox
) -> None:
    first = (
        DealBuilder()
        .of(
            WantedBuilder()
            .of(GigSheetBuilder().organized_by("organizer@example.test"))
            .replied_by("replier.b@example.test")
        )
        .save()
    )
    replies = client.get(
        f"/gig-sheets/{first.gig_sheet.link}/wanted/{first.wanted.id}/replies"
    ).json()["replies"]
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/gig-sheets/{first.gig_sheet.link}/wanted/{first.wanted.id}/choice",
        json={"reply": replies[0]["id"]},
    )

    read = client.get(f"/deals/{first.deal.id}")
    assert read.json()["state"] == "choice_withdrawn"


def test_returns_404_when_the_reply_is_not_to_this_wanted(
    client: TestClient, outbox: Outbox
) -> None:
    other = WantedBuilder().replied_by("replier@example.test").save()
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    chosen = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": other.replies[0].id},
    )

    assert chosen.status_code == 404
    assert chosen.json() == {"code": "reply_not_found"}
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "replied"
