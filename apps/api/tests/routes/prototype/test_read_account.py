"""PROTOTYPE (#563). Each test registers an address of its own: the accounts
are not emptied between tests."""

from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def register_supplier(client: TestClient, email: str) -> None:
    client.post(
        "/prototype/accounts",
        json={
            "email": email,
            "password": "a-long-password",
            "name": "Supplier A",
            "role": "supplier",
            "zone": "Bilbao",
        },
    )


def enter(client: TestClient, email: str) -> None:
    client.post(
        "/prototype/account-session",
        json={"email": email, "password": "a-long-password"},
    )


def deal_marked_by_its_organizer(
    client: TestClient, outbox: Outbox, supplier: str, outcome: dict[str, object]
) -> int:
    """A deal with the supplier, after its gig, that its organizer marks."""
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .on(date(2030, 2, 1))
                .with_venue("Venue A", "Bilbao")
            )
        )
        .with_supplier(supplier)
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    client.post(f"/deals/{saved.deal.id}/outcome", json=outcome)
    return saved.deal.id


def test_returns_401_when_nobody_has_signed_in(client: TestClient) -> None:
    read = client.get("/prototype/account")

    assert read.status_code == 401
    assert read.json() == {"code": "not_signed_in"}


def test_returns_404_when_the_session_has_no_account(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "with-code@example.test")

    read = client.get("/prototype/account")

    assert read.status_code == 404
    assert read.json() == {"code": "account_not_found"}


def test_nobody_knows_yet_an_account_without_outcomes(client: TestClient) -> None:
    register_supplier(client, "reads-new@example.test")

    read = client.get("/prototype/account")

    assert read.json()["reputation"] == {
        "state": "unknown",
        "fulfilled": 0,
        "failed": 0,
    }
    assert read.json()["replies"] == []


def test_two_fulfilled_deals_make_whoever_rents_trusted(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    register_supplier(client, "reads-trusted@example.test")
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    for _ in range(2):
        deal_marked_by_its_organizer(
            client, outbox, "reads-trusted@example.test", {"outcome": "fulfilled"}
        )
    enter(client, "reads-trusted@example.test")

    read = client.get("/prototype/account")

    assert read.json()["reputation"] == {
        "state": "trusted",
        "fulfilled": 2,
        "failed": 0,
    }


def test_a_failed_deal_questions_whoever_rents(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    register_supplier(client, "reads-questioned@example.test")
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    deal_marked_by_its_organizer(
        client,
        outbox,
        "reads-questioned@example.test",
        {"outcome": "failed", "reasons": ["piece_not_brought"]},
    )
    enter(client, "reads-questioned@example.test")

    read = client.get("/prototype/account")

    assert read.json()["reputation"] == {
        "state": "questioned",
        "fulfilled": 0,
        "failed": 1,
    }


def test_lists_the_replies_of_whoever_rents_with_their_deal(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    register_supplier(client, "reads-replies@example.test")
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    deal = deal_marked_by_its_organizer(
        client, outbox, "reads-replies@example.test", {"outcome": "fulfilled"}
    )
    enter(client, "reads-replies@example.test")

    read = client.get("/prototype/account")

    replies = read.json()["replies"]
    assert [reply["deal_id"] for reply in replies] == [deal]
    assert [reply["city"] for reply in replies] == ["Bilbao"]
    assert [reply["gig_date"] for reply in replies] == ["2030-02-01"]


def test_the_outcomes_of_whoever_rents_reach_an_organizer_too(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    client.post(
        "/prototype/accounts",
        json={
            "email": "reads-organizer@example.test",
            "password": "a-long-password",
            "name": "Organizer A",
            "role": "organizer",
        },
    )
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(
                GigSheetBuilder()
                .organized_by("reads-organizer@example.test")
                .on(date(2030, 2, 1))
            )
        )
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .save()
    )
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    sign_in(client, outbox, "supplier@example.test")
    client.post(
        f"/deals/{saved.deal.id}/outcome",
        json={"outcome": "failed", "reasons": ["not_paid"]},
    )
    enter(client, "reads-organizer@example.test")

    read = client.get("/prototype/account")

    assert read.json()["reputation"]["state"] == "questioned"
