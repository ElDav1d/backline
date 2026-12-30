from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from app.domain.permissions import Who
from app.domain.wanted import PlanB
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    SavedDeal,
    WantedBuilder,
    recorded_facts,
)
from tests.session import sign_in


def closed_deal(plan_b: PlanB | None = None) -> SavedDeal:
    """Ana organizes at La sala, and Juan rents the bass cabinet."""
    wanted = (
        WantedBuilder()
        .of(
            GigSheetBuilder()
            .organized_by("organizer@example.test")
            .with_contact("Ana")
            .with_venue("La sala", "Vitoria-Gasteiz")
        )
        .for_piece("pantalla de bajo")
    )
    if plan_b is not None:
        wanted = wanted.with_plan_b(plan_b)
    return (
        DealBuilder()
        .of(wanted)
        .with_supplier("supplier@example.test")
        .named("Juan")
        .accepted_by_both()
        .save()
    )


def test_cancels_the_deal(client: TestClient, outbox: Outbox) -> None:
    saved = (
        DealBuilder().with_supplier("supplier@example.test").accepted_by_both().save()
    )
    sign_in(client, outbox, "supplier@example.test")

    cancelled = client.post(f"/deals/{saved.deal.id}/cancellation")

    assert cancelled.status_code == 200
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["state"] == "cancelled"
    assert read["actions"] == ["read_deal"]


def test_lets_whoever_organizes_publish_another_wanted_once_it_is_cancelled(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    before = client.get(f"/deals/{saved.deal.id}").json()["actions"]

    client.post(f"/deals/{saved.deal.id}/cancellation")

    after = client.get(f"/deals/{saved.deal.id}").json()["actions"]
    assert "publish_wanted" not in before
    assert "publish_wanted" in after


def test_does_not_let_whoever_rents_the_piece_publish_another_wanted(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder().with_supplier("supplier@example.test").accepted_by_both().save()
    )
    sign_in(client, outbox, "supplier@example.test")

    client.post(f"/deals/{saved.deal.id}/cancellation")

    actions = client.get(f"/deals/{saved.deal.id}").json()["actions"]
    assert "publish_wanted" not in actions


def test_does_not_let_publish_another_wanted_once_the_gig_was_played(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .on(date(2020, 1, 1))
            )
        )
        .accepted_by_both()
        .to_reconfirm_by(datetime(2019, 12, 1, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    read = client.get(f"/deals/{saved.deal.id}").json()

    assert read["state"] == "cancelled"
    assert "publish_wanted" not in read["actions"]


def test_records_that_whoever_rents_the_piece_cancelled_and_how_long_before(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder().with_supplier("supplier@example.test").accepted_by_both().save()
    )
    sign_in(client, outbox, "supplier@example.test")

    client.post(f"/deals/{saved.deal.id}/cancellation")

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "cancelled"
    assert recorded_facts() == [
        Fact(
            FactKind.DEAL_CANCELLED,
            datetime(2030, 1, 1, 12, tzinfo=UTC),
            saved.wanted.id,
            reply_id=saved.deal.reply_id,
            deal_id=saved.deal.id,
            who=Who.SUPPLIER,
            days_before_gig=31,
        )
    ]


def test_records_that_whoever_organizes_cancelled_on_the_day_of_the_gig(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .on(date(2030, 2, 1))
            )
        )
        .accepted_by_both()
        .save()
    )
    # Already 1 February at the venue, still 31 January in UTC.
    clock.set(datetime(2030, 1, 31, 23, 30, tzinfo=UTC))
    sign_in(client, outbox, "organizer@example.test")

    client.post(f"/deals/{saved.deal.id}/cancellation")

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "cancelled"
    [fact] = recorded_facts()
    assert (fact.who, fact.days_before_gig) == (Who.ORGANIZER, 0)


def test_tells_whoever_organizes_that_whoever_rents_the_piece_cancelled(
    client: TestClient, outbox: Outbox
) -> None:
    saved = closed_deal(PlanB(played_with="la pantalla que hay en la sala"))
    sign_in(client, outbox, "supplier@example.test")

    client.post(f"/deals/{saved.deal.id}/cancellation")

    sent = outbox.last_to("organizer@example.test")
    assert sent.subject == (
        "noroadie - Juan: Trato cancelado · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body == (
        "Juan ha cancelado el trato: no puede llevar su pantalla de bajo a La "
        "sala el viernes 1 de febrero.\n\n"
        "Entra el plan B: se toca con la pantalla que hay en la sala. La hoja y "
        "las listas de carga ya lo dicen; avisa a las bandas del cartel.\n\n"
        "Si te da tiempo, puedes publicar otro «se busca» desde la hoja:\n"
        f"http://localhost:3000/hojas/{saved.gig_sheet.link}"
    )


def test_tells_whoever_rents_the_piece_that_whoever_organizes_cancelled(
    client: TestClient, outbox: Outbox
) -> None:
    saved = closed_deal(PlanB(venue=True))
    sign_in(client, outbox, "organizer@example.test")

    client.post(f"/deals/{saved.deal.id}/cancellation")

    sent = outbox.last_to("supplier@example.test")
    assert sent.subject == (
        "noroadie - Ana: Trato cancelado · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body == (
        "Ana ha cancelado el trato: ya no hace falta que lleves tu pantalla de "
        "bajo a La sala el viernes 1 de febrero.\n\n"
        "No tienes que hacer nada. Si tienes dudas, llama a Ana: 611 111 111.\n\n"
        "El trato, ya cancelado:\n"
        f"http://localhost:3000/tratos/{saved.deal.id}"
    )


def test_tells_only_the_other_party(client: TestClient, outbox: Outbox) -> None:
    saved = closed_deal()
    sign_in(client, outbox, "supplier@example.test")
    before = len(outbox.sent_to("supplier@example.test"))

    client.post(f"/deals/{saved.deal.id}/cancellation")

    assert len(outbox.sent_to("supplier@example.test")) == before
    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_stays_cancelled_when_the_email_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = closed_deal()
    sign_in(client, outbox, "supplier@example.test")
    outbox.stop_answering()

    cancelled = client.post(f"/deals/{saved.deal.id}/cancellation")

    assert cancelled.status_code == 200
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "cancelled"


def test_tells_both_parties_who_cancelled(client: TestClient, outbox: Outbox) -> None:
    saved = closed_deal()
    sign_in(client, outbox, "supplier@example.test")

    cancelled = client.post(f"/deals/{saved.deal.id}/cancellation")

    assert cancelled.json()["cancelled_by"] == "supplier"
    assert cancelled.json()["cancelled_at"] == "2030-01-01T12:00:00Z"
    sign_in(client, outbox, "organizer@example.test")
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["cancelled_by"] == "supplier"


def test_says_whoever_organizes_cancelled(client: TestClient, outbox: Outbox) -> None:
    saved = closed_deal()
    sign_in(client, outbox, "organizer@example.test")

    client.post(f"/deals/{saved.deal.id}/cancellation")

    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["cancelled_by"] == "organizer"


def test_says_nobody_cancelled_a_deal_that_was_not_reconfirmed_in_time(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 20, tzinfo=UTC))
        .save()
    )
    clock.set(datetime(2030, 1, 21, tzinfo=UTC))
    sign_in(client, outbox, "supplier@example.test")

    read = client.get(f"/deals/{saved.deal.id}").json()

    assert read["state"] == "cancelled"
    assert read["cancelled_by"] is None


def test_publishes_another_wanted_once_whoever_rents_the_piece_cancelled(
    client: TestClient, outbox: Outbox
) -> None:
    saved = closed_deal(PlanB(venue=True))
    link = saved.gig_sheet.link
    sign_in(client, outbox, "supplier@example.test")
    client.post(f"/deals/{saved.deal.id}/cancellation")
    sign_in(client, outbox, "organizer@example.test")
    piece = client.get(f"/gig-sheets/{link}").json()["pieces"][0]

    published = client.post(
        f"/gig-sheets/{link}/pieces/{piece['id']}/wanted",
        json={
            "deadline": "2030-01-25T18:00:00Z",
            "plan_b": {"provided_by": "venue"},
        },
    )

    assert "publish_wanted" in piece["actions"]
    assert piece["wanted"]["plan_b_enters"] is True
    assert published.status_code == 201
    asked = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["wanted"]
    assert (asked["state"], asked["plan_b_enters"]) == ("open", False)
