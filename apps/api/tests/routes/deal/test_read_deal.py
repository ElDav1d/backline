from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from app.domain.wanted import PlanB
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
        "cancelled_at",
        "changed_times",
        "delivery_time",
        "gig_sheet_link",
        "id",
        "marked",
        "organizer_accepted_at",
        "organizer_phone",
        "pickup_time",
        "piece_id",
        "plan_b",
        "reconfirm_by",
        "reconfirm_until",
        "reconfirmed_at",
        "state",
        "supplier_accepted_at",
        "supplier_name",
        "supplier_phone",
        "terms",
    ]
    assert answer["id"] == saved.deal.id
    assert answer["state"] == "chosen"
    assert answer["organizer_accepted_at"] is None
    assert answer["supplier_accepted_at"] is None
    assert answer["reconfirm_by"] is None
    assert answer["reconfirm_until"] is None
    assert answer["delivery_time"] is None
    assert answer["pickup_time"] is None
    assert answer["changed_times"] == []
    assert answer["reconfirmed_at"] is None
    assert answer["cancelled_at"] is None
    assert answer["marked"] is None
    assert answer["plan_b"] is None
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
        "vouched",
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
    assert terms["vouched"] is False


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


def test_gives_both_parties_whom_to_call_once_the_deal_is_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .with_contact("Ana", "611 111 111")
            )
        )
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )

    for email in ("organizer@example.test", "supplier@example.test"):
        sign_in(client, outbox, email)
        answer = client.get(f"/deals/{saved.deal.id}").json()

        assert answer["supplier_name"] == "Supplier A"
        assert answer["supplier_phone"] == "600 000 000"
        assert answer["organizer_phone"] == "611 111 111"


def test_does_not_give_whom_to_call_before_the_deal_is_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .with_contact("Ana", "611 111 111")
            )
        )
        .with_supplier("supplier@example.test")
        .save()
    )
    sign_in(client, outbox, "supplier@example.test")

    answer = client.get(f"/deals/{saved.deal.id}").json()

    assert answer["supplier_name"] is None
    assert answer["supplier_phone"] is None
    assert answer["organizer_phone"] is None


def test_gives_the_gig_sheet_and_the_piece_only_to_whoever_organizes(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    organizers = client.get(f"/deals/{saved.deal.id}").json()
    sign_in(client, outbox, "supplier@example.test")
    suppliers = client.get(f"/deals/{saved.deal.id}").json()

    assert organizers["gig_sheet_link"] == saved.gig_sheet.link
    assert organizers["piece_id"] == saved.wanted.piece_id
    assert suppliers["gig_sheet_link"] is None
    assert suppliers["piece_id"] is None


def test_tells_both_parties_that_somebody_of_the_lineup_knows_the_supplier(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .with_supplier("supplier@example.test")
        .vouched()
        .accepted_by_both()
        .save()
    )

    for email in ("organizer@example.test", "supplier@example.test"):
        sign_in(client, outbox, email)
        answer = client.get(f"/deals/{saved.deal.id}").json()

        assert answer["terms"]["vouched"] is True


def read_by_both(
    client: TestClient, outbox: Outbox, wanted: WantedBuilder
) -> tuple[dict[str, object], str]:
    """A closed deal of `wanted`: what whoever organizes reads of its plan B,
    and the whole answer whoever rents the piece gets."""
    saved = (
        DealBuilder()
        .of(wanted)
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    organizers = client.get(f"/deals/{saved.deal.id}").json()
    sign_in(client, outbox, "supplier@example.test")
    suppliers = client.get(f"/deals/{saved.deal.id}")
    assert suppliers.json()["plan_b"] is None
    return organizers["plan_b"], suppliers.text


def test_gives_the_band_of_the_plan_b_only_to_whoever_organizes(
    client: TestClient, outbox: Outbox
) -> None:
    sheet = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_band("Band A")
        .save()
    )
    wanted = (
        WantedBuilder()
        .of_saved(sheet.gig_sheet)
        .with_plan_b(PlanB(band_id=sheet.bands[0].id))
    )

    plan_b, suppliers = read_by_both(client, outbox, wanted)

    assert plan_b == {"band": "Band A", "venue": False, "played_with": None}
    assert "Band A" not in suppliers


def test_gives_the_venue_of_the_plan_b_only_to_whoever_organizes(
    client: TestClient, outbox: Outbox
) -> None:
    wanted = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .with_plan_b(PlanB(venue=True))
    )

    plan_b, _ = read_by_both(client, outbox, wanted)

    assert plan_b == {"band": None, "venue": True, "played_with": None}


def test_gives_what_the_plan_b_is_played_with_only_to_whoever_organizes(
    client: TestClient, outbox: Outbox
) -> None:
    wanted = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .with_plan_b(PlanB(played_with="the combo of the venue"))
    )

    plan_b, suppliers = read_by_both(client, outbox, wanted)

    assert plan_b == {
        "band": None,
        "venue": False,
        "played_with": "the combo of the venue",
    }
    assert "the combo of the venue" not in suppliers


def test_does_not_give_the_plan_b_to_whoever_was_chosen_before_accepting(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(WantedBuilder().with_plan_b(PlanB(venue=True)))
        .with_supplier("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "replier@example.test")

    answer = client.get(f"/deals/{saved.deal.id}").json()

    assert answer["plan_b"] is None


def test_says_when_it_was_reconfirmed_and_when_it_was_cancelled(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "supplier@example.test")
    client.post(
        f"/deals/{saved.deal.id}/reconfirmation",
        json={"delivery_time": "17:00", "pickup_time": "00:30"},
    )
    client.post(f"/deals/{saved.deal.id}/cancellation")

    answer = client.get(f"/deals/{saved.deal.id}").json()

    assert answer["reconfirmed_at"] is not None
    assert answer["cancelled_at"] is not None
