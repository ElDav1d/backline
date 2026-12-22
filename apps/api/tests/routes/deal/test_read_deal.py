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
    answer = read.json()
    # Every field of the answer, by its name: it is too large to write whole.
    assert sorted(answer) == [
        "actions",
        "id",
        "organizer_accepted_at",
        "reconfirm_by",
        "state",
        "supplier_accepted_at",
        "terms",
    ]
    assert answer["id"] == saved.deal.id
    assert answer["state"] == "chosen"
    assert answer["organizer_accepted_at"] is None
    assert answer["supplier_accepted_at"] is None
    assert answer["reconfirm_by"] is None
    assert answer["actions"] == ["read_deal", "accept_deal", "decline_deal"]
    terms = answer["terms"]
    assert sorted(terms) == [
        "address",
        "city",
        "gig_date",
        "organizer_name",
        "payers",
        "piece",
        "price",
        "reply_piece",
        "reply_specs",
        "share",
        "supplier_email",
        "venue",
    ]
    assert terms["piece"] == "combo"
    assert terms["reply_piece"] == "combo"
    assert terms["reply_specs"] == "Modelo y medidas"
    assert terms["price"] == "40.00"
    assert terms["gig_date"] == "2030-02-01"
    assert terms["venue"] is None
    assert terms["city"] is None
    assert terms["address"] is None
    assert terms["organizer_name"] is None
    assert terms["payers"] == []
    assert terms["share"] is None
    assert terms["supplier_email"] == "replier@example.test"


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
