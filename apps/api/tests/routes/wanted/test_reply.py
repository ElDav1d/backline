from datetime import UTC, date, datetime
from typing import Any

from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from tests.builders import (
    GigSheetBuilder,
    WantedBuilder,
    recorded_facts,
)
from tests.session import sign_in

ORGANIZER = "organizer@example.test"
REPLIER = "replier@example.test"


def reply_body(**changes: Any) -> dict[str, Any]:
    return {
        "email": REPLIER,
        "piece": "Pantalla de bajo 4x10",
        "specs": "Ampeg SVT, 4x10 a 8 ohmios, en buen estado",
        "price": 40,
        "vouched": True,
    } | changes


def organized_wanted() -> WantedBuilder:
    return (
        WantedBuilder()
        .of(
            GigSheetBuilder()
            .organized_by(ORGANIZER)
            .on(date(2030, 2, 1))
            .with_venue("La sala", "Vitoria-Gasteiz")
        )
        .for_piece("pantalla de bajo")
        .with_deadline(datetime(2030, 1, 29, 12, tzinfo=UTC))
    )


def test_the_wanted_has_a_reply_once_someone_replies(
    client: TestClient, outbox: Outbox
) -> None:
    saved = WantedBuilder().save()

    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body())

    assert replied.status_code == 200
    sign_in(client, outbox, ORGANIZER)
    read = client.get(f"/wanted/{saved.wanted.id}")
    assert read.json()["state"] == "replied"


def test_whoever_organizes_reads_what_the_reply_says(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()
    client.post(
        f"/wanted/{saved.wanted.id}/replies",
        json=reply_body(price="40.50", vouched=False),
    )
    sign_in(client, outbox, ORGANIZER)

    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )

    [only] = read.json()["replies"]
    assert only["piece"] == "Pantalla de bajo 4x10"
    assert only["specs"] == "Ampeg SVT, 4x10 a 8 ohmios, en buen estado"
    assert only["price"] == "40.50"
    assert only["vouched"] is False


def test_nobody_is_given_the_address_of_whoever_replied(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()
    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body())
    sign_in(client, outbox, ORGANIZER)
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    page = client.get(f"/wanted/{saved.wanted.id}")

    for answered in (replied, read, page):
        assert REPLIER not in answered.text


def test_whoever_organizes_is_told_of_the_new_reply(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()

    client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body())

    told = outbox.last_to(ORGANIZER)
    sign_in(client, outbox, ORGANIZER)
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    reply_id = read.json()["replies"][0]["id"]
    assert told.subject == (
        "bookliner - Respuesta nueva · pantalla de bajo, La sala, viernes 1"
    )
    assert "pantalla de bajo" in told.body
    assert "viernes 1 de febrero en La sala, Vitoria-Gasteiz" in told.body
    assert "Pide 40 €, y le conoce alguien del cartel." in told.body
    assert (
        f"/hojas/{saved.gig_sheet.link}/se-busca/{saved.wanted.id}"
        f"/respuestas/{reply_id}\n"
    ) in told.body
    assert "hasta el martes 29 de enero" in told.body
    assert REPLIER not in told.body
    assert outbox.sent_to(REPLIER) == []


def test_the_email_does_not_say_somebody_knows_whoever_replied_if_nobody_does(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()

    client.post(
        f"/wanted/{saved.wanted.id}/replies",
        json=reply_body(price="40.50", vouched=False),
    )

    body = outbox.last_to(ORGANIZER).body
    assert "Pide 40,50 €." in body
    assert "cartel" not in body


def test_vouching_is_optional(client: TestClient, outbox: Outbox) -> None:
    saved = organized_wanted().save()
    body = reply_body()
    del body["vouched"]

    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=body)

    assert replied.status_code == 200
    sign_in(client, outbox, ORGANIZER)
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert read.json()["replies"][0]["vouched"] is False


def test_a_reply_with_something_empty_or_mistaken_is_not_taken(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()

    mistaken = client.post(
        f"/wanted/{saved.wanted.id}/replies", json=reply_body(piece=" ")
    )

    assert mistaken.status_code == 422
    assert mistaken.json() == {"code": "validation_failed"}
    assert outbox.sent_to(ORGANIZER) == []


def test_a_reply_without_a_price_is_not_taken(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()
    body = reply_body()
    del body["price"]

    missing = client.post(f"/wanted/{saved.wanted.id}/replies", json=body)

    assert missing.status_code == 422
    assert outbox.sent_to(ORGANIZER) == []


def test_a_price_that_is_not_a_positive_amount_of_euros_is_not_taken(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()

    free = client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body(price=0))
    cents = client.post(
        f"/wanted/{saved.wanted.id}/replies", json=reply_body(price="40.123")
    )

    assert (free.status_code, cents.status_code) == (422, 422)
    assert outbox.sent_to(ORGANIZER) == []


def test_an_address_that_is_not_one_is_not_taken(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()

    mistaken = client.post(
        f"/wanted/{saved.wanted.id}/replies", json=reply_body(email="nope")
    )

    assert mistaken.status_code == 422
    assert outbox.sent_to(ORGANIZER) == []


def test_a_reply_is_not_kept_if_whoever_organizes_cannot_be_told(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().save()
    sign_in(client, outbox, ORGANIZER)
    outbox.stop_answering()

    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body())

    assert replied.status_code == 503
    assert replied.json() == {"code": "email_not_sent"}
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "open"


def test_a_closed_wanted_takes_no_reply_and_tells_nobody(
    client: TestClient, outbox: Outbox
) -> None:
    saved = organized_wanted().closed_at(datetime(2030, 1, 10, tzinfo=UTC)).save()

    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body())

    assert replied.status_code == 403
    assert outbox.sent_to(ORGANIZER) == []


def test_a_wanted_takes_no_more_replies_than_a_person_can_choose_among(
    client: TestClient, outbox: Outbox
) -> None:
    full = organized_wanted()
    for number in range(20):
        full = full.replied_by(f"replier{number}@example.test")
    saved = full.save()

    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body())

    assert replied.status_code == 429
    assert replied.json() == {"code": "too_many_requests"}
    assert outbox.sent_to(ORGANIZER) == []


def test_records_when_the_reply_arrived(client: TestClient, outbox: Outbox) -> None:
    saved = WantedBuilder().save()

    client.post(f"/wanted/{saved.wanted.id}/replies", json=reply_body())

    sign_in(client, outbox, ORGANIZER)
    [reply] = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    ).json()["replies"]
    assert recorded_facts() == [
        Fact(
            FactKind.REPLY_RECEIVED,
            datetime(2030, 1, 1, 12, tzinfo=UTC),
            saved.wanted.id,
            reply_id=reply["id"],
        )
    ]
