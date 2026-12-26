from dataclasses import replace
from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.deal import Outcome
from app.domain.fact import Fact, FactKind
from app.domain.permissions import Who
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    WantedBuilder,
    recorded_facts,
)
from tests.session import sign_in


def test_marks_the_outcome_only_for_the_party_that_marks_it(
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
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    sign_in(client, outbox, "organizer@example.test")

    marked = client.post(
        f"/deals/{saved.deal.id}/outcome", json={"outcome": "fulfilled"}
    )

    assert marked.status_code == 200
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "outcome_marked"
    sign_in(client, outbox, "supplier@example.test")
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "after_gig"


def test_neither_party_marks_the_outcome_twice(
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
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    outcome = f"/deals/{saved.deal.id}/outcome"

    # specs/permissions.csv, organizer and supplier with mark_outcome in
    # outcome_marked.
    for party in ("organizer@example.test", "supplier@example.test"):
        sign_in(client, outbox, party)
        first = client.post(outcome, json={"outcome": "fulfilled"})

        again = client.post(outcome, json={"outcome": "failed"})

        assert first.status_code == 200
        assert again.status_code == 403
        assert again.json() == {"code": "not_allowed"}


def after_the_gig(client: TestClient, clock: FixedClock) -> int:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .on(date(2030, 2, 1))
            )
        )
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    return saved.deal.id


def test_says_to_whoever_marks_it_what_they_marked_and_when(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    sign_in(client, outbox, "supplier@example.test")

    marked = client.post(
        f"/deals/{deal_id}/outcome",
        json={
            "outcome": "failed",
            "reasons": ["not_paid", "not_on_time"],
            "note": "  Nos dejaron esperando  ",
        },
    )

    assert marked.status_code == 200
    assert marked.json()["marked"] == {
        "outcome": "failed",
        "reasons": ["not_paid", "not_on_time"],
        "note": "Nos dejaron esperando",
        "marked_at": "2030-02-02T10:00:00Z",
    }
    assert client.get(f"/deals/{deal_id}").json()["marked"] == marked.json()["marked"]


def test_each_party_reads_only_the_text_they_wrote(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    outcome = f"/deals/{deal_id}/outcome"
    failed = {"outcome": "failed", "reasons": ["other"]}
    sign_in(client, outbox, "supplier@example.test")
    client.post(outcome, json={**failed, "note": "Lo de quien alquila"})
    sign_in(client, outbox, "organizer@example.test")
    client.post(outcome, json={**failed, "note": "Lo de quien organiza"})

    by_organizer = client.get(f"/deals/{deal_id}")
    sign_in(client, outbox, "supplier@example.test")
    by_supplier = client.get(f"/deals/{deal_id}")

    assert by_organizer.json()["marked"]["note"] == "Lo de quien organiza"
    assert "Lo de quien alquila" not in by_organizer.text
    assert by_supplier.json()["marked"]["note"] == "Lo de quien alquila"
    assert "Lo de quien organiza" not in by_supplier.text


def test_the_other_party_does_not_read_what_was_marked(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    sign_in(client, outbox, "supplier@example.test")
    client.post(
        f"/deals/{deal_id}/outcome",
        json={"outcome": "failed", "reasons": ["not_paid"], "note": "Texto-señuelo"},
    )
    sign_in(client, outbox, "organizer@example.test")

    read = client.get(f"/deals/{deal_id}")

    assert read.json()["marked"] is None
    assert read.json()["state"] == "after_gig"
    assert "not_paid" not in read.text
    assert "Texto-señuelo" not in read.text


def test_marks_each_party_with_the_reasons_of_its_own_list(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    sign_in(client, outbox, "organizer@example.test")

    marked = client.post(
        f"/deals/{deal_id}/outcome",
        json={"outcome": "failed", "reasons": ["piece_not_working", "arrived_late"]},
    )

    assert marked.status_code == 200
    read = client.get(f"/deals/{deal_id}").json()
    assert read["marked"]["reasons"] == ["piece_not_working", "arrived_late"]


def test_marks_a_fulfilled_outcome_without_reasons(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    sign_in(client, outbox, "organizer@example.test")

    marked = client.post(f"/deals/{deal_id}/outcome", json={"outcome": "fulfilled"})

    assert marked.status_code == 200
    assert client.get(f"/deals/{deal_id}").json()["marked"] == {
        "outcome": "fulfilled",
        "reasons": [],
        "note": None,
        "marked_at": "2030-02-02T10:00:00Z",
    }


def test_refuses_a_failed_outcome_without_a_reason_and_marks_nothing(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    sign_in(client, outbox, "supplier@example.test")

    refused = client.post(
        f"/deals/{deal_id}/outcome", json={"outcome": "failed", "note": "Algo pasó"}
    )

    assert refused.status_code == 422
    assert refused.json() == {"code": "outcome_reasons_missing"}
    assert client.get(f"/deals/{deal_id}").json()["state"] == "after_gig"


def test_refuses_a_reason_of_the_list_of_the_other_party(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    sign_in(client, outbox, "supplier@example.test")

    refused = client.post(
        f"/deals/{deal_id}/outcome",
        json={"outcome": "failed", "reasons": ["piece_not_brought"]},
    )

    assert refused.status_code == 422
    assert refused.json() == {"code": "outcome_reason_unknown"}
    assert client.get(f"/deals/{deal_id}").json()["marked"] is None


def test_does_not_mark_before_the_day_after_the_gig(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    deal_id = after_the_gig(client, clock)
    clock.set(datetime(2030, 2, 1, 22, 0, tzinfo=UTC))
    sign_in(client, outbox, "supplier@example.test")

    refused = client.post(f"/deals/{deal_id}/outcome", json={"outcome": "fulfilled"})

    assert refused.status_code == 403
    assert refused.json() == {"code": "not_allowed"}
    assert client.get(f"/deals/{deal_id}").json()["marked"] is None


def test_whoever_is_both_parties_marks_nothing_with_a_reason_of_only_one_list(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder().organized_by("both@example.test").on(date(2030, 2, 1))
            )
        )
        .with_supplier("both@example.test")
        .accepted_by_both()
        .save()
    )
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    sign_in(client, outbox, "both@example.test")

    refused = client.post(
        f"/deals/{saved.deal.id}/outcome",
        json={"outcome": "failed", "reasons": ["arrived_late"]},
    )

    assert refused.status_code == 422
    assert refused.json() == {"code": "outcome_reason_unknown"}
    assert client.get(f"/deals/{saved.deal.id}").json()["marked"] is None


def test_records_what_each_party_marked_of_the_other(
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
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    outcome = f"/deals/{saved.deal.id}/outcome"

    sign_in(client, outbox, "organizer@example.test")
    client.post(outcome, json={"outcome": "fulfilled"})
    sign_in(client, outbox, "supplier@example.test")
    client.post(outcome, json={"outcome": "failed", "reasons": ["not_paid"]})

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "outcome_marked"
    marked = Fact(
        FactKind.OUTCOME_MARKED,
        datetime(2030, 2, 2, 10, tzinfo=UTC),
        saved.wanted.id,
        reply_id=saved.deal.reply_id,
        deal_id=saved.deal.id,
    )
    assert recorded_facts() == [
        replace(marked, who=Who.ORGANIZER, outcome=Outcome.FULFILLED),
        replace(marked, who=Who.SUPPLIER, outcome=Outcome.FAILED),
    ]
