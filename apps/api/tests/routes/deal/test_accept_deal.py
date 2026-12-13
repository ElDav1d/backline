from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_keeps_when_the_organizer_accepted(client: TestClient, outbox: Outbox) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    accepted = client.post(f"/deals/{saved.deal.id}/acceptance")

    assert accepted.status_code == 200
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["organizer_accepted_at"] == "2030-01-01T12:00:00Z"
    assert read["state"] == "chosen"


def test_closes_the_deal_once_both_parties_accept(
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
    client.post(f"/deals/{saved.deal.id}/acceptance")
    sign_in(client, outbox, "replier@example.test")

    client.post(f"/deals/{saved.deal.id}/acceptance")

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "closed"
