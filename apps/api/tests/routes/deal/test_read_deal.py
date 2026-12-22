from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_returns_the_deal_with_what_the_chosen_replier_may_do(
    client: TestClient, outbox: Outbox
) -> None:
    saved = DealBuilder().with_supplier("replier@example.test").save()
    sign_in(client, outbox, "replier@example.test")

    read = client.get(f"/deals/{saved.deal.id}")

    assert read.status_code == 200
    assert read.json()["id"] == saved.deal.id
    assert read.json()["state"] == "chosen"
    assert read.json()["actions"] == ["read_deal", "accept_deal", "decline_deal"]


def test_returns_the_terms_whoever_was_chosen_reads_before_accepting(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder()
            .of(
                GigSheetBuilder()
                .with_contact("Ana")
                .with_venue("La sala", "Vitoria-Gasteiz")
                .with_address("Calle Mayor, 12")
            )
            .for_piece("pantalla de bajo")
        )
        .with_supplier("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "replier@example.test")

    read = client.get(f"/deals/{saved.deal.id}")

    terms = read.json()["terms"]
    assert terms["piece"] == "pantalla de bajo"
    assert terms["reply_piece"] == "combo"
    assert terms["price"] == "40.00"
    assert terms["venue"] == "La sala"
    assert terms["address"] == "Calle Mayor, 12"
    assert terms["organizer_name"] == "Ana"
    assert terms["supplier_email"] == "replier@example.test"


def test_does_not_give_the_organizer_the_address_of_whoever_replied(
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

    read = client.get(f"/deals/{saved.deal.id}")

    assert read.status_code == 200
    assert "replier@example.test" not in read.text
