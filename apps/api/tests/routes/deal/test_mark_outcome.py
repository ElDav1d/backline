from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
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
