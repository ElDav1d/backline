from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from tests.builders import (
    DealBuilder,
    recorded_facts,
)
from tests.session import sign_in


def test_reconfirms_the_deal(client: TestClient, outbox: Outbox) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "supplier@example.test")

    reconfirmed = client.post(
        f"/deals/{saved.deal.id}/reconfirmation",
        json={"delivery_time": "17:00", "pickup_time": "00:30"},
    )

    assert reconfirmed.status_code == 200
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "reconfirmed"


def test_reconfirms_the_new_time_after_a_change(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC))
        .reconfirmed_at(datetime(2030, 1, 1, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:30", "pickup_time": "00:30"},
    )
    sign_in(client, outbox, "supplier@example.test")

    reconfirmed = client.post(
        f"/deals/{saved.deal.id}/reconfirmation",
        json={"delivery_time": "16:30", "pickup_time": "00:30"},
    )

    assert reconfirmed.status_code == 200
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["state"] == "reconfirmed"
    assert read["changed_times"] == []


def test_a_deal_never_reconfirmed_is_cancelled_once_its_last_day_ends(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "supplier@example.test")
    clock.set(datetime(2030, 1, 28, tzinfo=UTC))

    read = client.get(f"/deals/{saved.deal.id}").json()

    assert read["state"] == "cancelled"
    assert read["cancelled_at"] is None
    assert "reconfirm" not in read["actions"]


def test_refuses_to_reconfirm_times_that_changed_since_they_were_read(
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

    reconfirmed = client.post(
        f"/deals/{saved.deal.id}/reconfirmation",
        json={"delivery_time": "18:00", "pickup_time": "00:30"},
    )

    assert reconfirmed.status_code == 409
    assert reconfirmed.json() == {"code": "times_changed"}
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "times_set"


def test_records_when_the_deal_was_reconfirmed(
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

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "reconfirmed"
    assert recorded_facts() == [
        Fact(
            FactKind.DEAL_RECONFIRMED,
            datetime(2030, 1, 1, 12, tzinfo=UTC),
            saved.wanted.id,
            reply_id=saved.deal.reply_id,
            deal_id=saved.deal.id,
        )
    ]
