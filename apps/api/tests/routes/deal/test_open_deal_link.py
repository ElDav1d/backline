from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder, SavedWanted, WantedBuilder
from tests.deal_link import deal_link_in, open_deal_link
from tests.session import sign_in, token_in


def choose(client: TestClient, outbox: Outbox, wanted: WantedBuilder) -> SavedWanted:
    """Whoever organizes chooses the first reply, and signs out."""
    saved = wanted.save()
    sign_in(client, outbox, saved.gig_sheet.organizer)
    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )
    client.delete("/session")
    return saved


def test_identifies_whoever_was_chosen(client: TestClient, outbox: Outbox) -> None:
    choose(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)

    opened = open_deal_link(client, outbox, "replier@example.test")

    assert opened.status_code == 200
    assert opened.json()["state"] == "chosen"
    assert client.get("/session").json()["email"] == "replier@example.test"
    assert client.get(f"/deals/{deal_id}").status_code == 200


def test_returns_400_with_a_token_that_is_not_the_one_sent(
    client: TestClient, outbox: Outbox
) -> None:
    choose(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)

    opened = client.post(f"/deals/{deal_id}/link", json={"token": "not-the-one"})

    assert opened.status_code == 400
    assert opened.json() == {"code": "link_expired"}
    assert client.get("/session").status_code == 401


def test_says_the_choice_was_withdrawn_with_the_day_the_venue_and_the_piece(
    client: TestClient, outbox: Outbox
) -> None:
    saved = choose(
        client,
        outbox,
        WantedBuilder()
        .of(
            GigSheetBuilder()
            .organized_by("organizer@example.test")
            .with_contact("Ana")
            .with_venue("La sala", "Vitoria-Gasteiz")
        )
        .for_piece("pantalla de bajo", "4×10, a 8 Ω. Con ruedas.")
        .replied_by("replier@example.test"),
    )
    sign_in(client, outbox, "organizer@example.test")
    client.delete(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice")
    client.delete("/session")
    deal_id, token = deal_link_in(chosen_email(outbox))

    opened = client.post(f"/deals/{deal_id}/link", json={"token": token})

    assert opened.status_code == 403
    assert opened.json() == {
        "code": "deal_choice_withdrawn",
        "deal_gone": {
            "gig_date": "2030-02-01",
            "venue": "La sala",
            "city": "Vitoria-Gasteiz",
            "piece": "pantalla de bajo",
            "specs": "4×10, a 8 Ω. Con ruedas.",
        },
    }
    assert client.get("/session").status_code == 401


def test_says_the_deadline_passed(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    choose(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    clock.set(datetime(2030, 1, 20, tzinfo=UTC))

    opened = open_deal_link(client, outbox, "replier@example.test")

    assert opened.status_code == 403
    assert opened.json()["code"] == "deal_expired"
    assert "organizer_name" not in opened.json()["deal_gone"]


def test_says_whoever_replied_cannot_bring_it_with_the_name_of_the_organizer(
    client: TestClient, outbox: Outbox
) -> None:
    choose(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana").on(date(2030, 2, 1)))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)
    open_deal_link(client, outbox, "replier@example.test")
    client.post(f"/deals/{deal_id}/decline")

    opened = open_deal_link(client, outbox, "replier@example.test")

    assert opened.status_code == 403
    assert opened.json()["code"] == "deal_declined"
    assert opened.json()["deal_gone"]["organizer_name"] == "Ana"
    assert client.get(f"/deals/{deal_id}").status_code == 403


def chosen_email(outbox: Outbox) -> str:
    """The body of the "you have been chosen" email, sent before the one of the
    withdrawal."""
    return outbox.sent_to("replier@example.test")[0].body


def test_returns_400_with_the_link_of_a_sign_in_email(
    client: TestClient, outbox: Outbox
) -> None:
    choose(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)
    client.post("/sign-in", json={"email": "replier@example.test"})
    token = token_in(outbox.last_to("replier@example.test").body)

    opened = client.post(f"/deals/{deal_id}/link", json={"token": token})

    assert opened.status_code == 400
    assert opened.json() == {"code": "link_expired"}
    assert client.get("/session").status_code == 401


def test_says_the_choice_was_withdrawn_once_the_wanted_is_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = choose(
        client,
        outbox,
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test"),
    )
    deal_id, token = deal_link_in(outbox.last_to("replier@example.test").body)
    sign_in(client, outbox, "organizer@example.test")
    client.post(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure")
    client.delete("/session")

    opened = client.post(f"/deals/{deal_id}/link", json={"token": token})

    assert opened.status_code == 403
    assert opened.json()["code"] == "deal_choice_withdrawn"
    assert client.get("/session").status_code == 401


def test_returns_400_with_the_link_of_another_deal(
    client: TestClient, outbox: Outbox
) -> None:
    choose(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    _, token = deal_link_in(outbox.last_to("replier@example.test").body)
    choose(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    other, _ = deal_link_in(outbox.last_to("replier@example.test").body)

    opened = client.post(f"/deals/{other}/link", json={"token": token})

    assert opened.status_code == 400
    assert opened.json() == {"code": "link_expired"}
    assert client.get("/session").status_code == 401
