from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from app.domain.permissions import Who
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    WantedBuilder,
    recorded_facts,
)
from tests.session import sign_in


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
