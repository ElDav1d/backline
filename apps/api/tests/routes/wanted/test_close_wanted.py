from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_closes_the_wanted(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    closed = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure"
    )

    assert closed.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "closed"


def test_withdraws_the_choice_of_the_chosen_reply(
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

    client.post(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure")

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "choice_withdrawn"
    # Whoever was chosen can no longer accept the deal, nor read it
    # (specs/permissions.csv, replier and read_deal in choice_withdrawn).
    sign_in(client, outbox, "replier@example.test")
    accepted = client.post(f"/deals/{saved.deal.id}/acceptance")
    assert accepted.status_code == 403
    assert client.get(f"/deals/{saved.deal.id}").status_code == 403
    assert accepted.json() == {"code": "not_allowed"}


def test_tells_whoever_replied_that_it_is_no_longer_wanted(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder()
            .organized_by("organizer@example.test")
            .with_contact("Contact A")
            .with_venue("Venue A", "City A")
        )
        .replied_by("first@example.test")
        .replied_by("second@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    client.post(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure")

    [sent] = outbox.sent_to("first@example.test")
    assert sent.subject == (
        "noroadie - Contact A: Ya no se busca · combo, Venue A, viernes 1"
    )
    assert sent.body == (
        "Gracias por responder al «se busca» de combo para el viernes 1 de "
        "febrero en Venue A, City A.\n\n"
        "Quien organiza ha cerrado el «se busca» sin elegir ninguna "
        "respuesta: ya no necesita la pieza. No tienes que hacer nada."
    )
    assert len(outbox.sent_to("second@example.test")) == 1


def test_forgets_the_addresses_of_whoever_replied_once_they_are_told(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .replied_by("first@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link = saved.gig_sheet.link

    client.post(f"/gig-sheets/{link}/wanted/{saved.wanted.id}/closure")

    replies = client.get(f"/gig-sheets/{link}/wanted/{saved.wanted.id}/replies")
    assert replies.json()["replies"] == []
    assert len(outbox.sent_to("first@example.test")) == 1


def test_closes_the_wanted_when_one_of_its_emails_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .replied_by("first@example.test")
        .replied_by("second@example.test")
        .replied_by("third@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link = saved.gig_sheet.link
    outbox.stop_answering_to("second@example.test")

    closed = client.post(f"/gig-sheets/{link}/wanted/{saved.wanted.id}/closure")

    assert closed.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "closed"
    assert len(outbox.sent_to("first@example.test")) == 1
    assert len(outbox.sent_to("third@example.test")) == 1
    replies = client.get(f"/gig-sheets/{link}/wanted/{saved.wanted.id}/replies")
    assert replies.json()["replies"] == []


def test_tells_nobody_when_whoever_asks_may_not_close_it(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder().of(GigSheetBuilder()).replied_by("first@example.test").save()
    )

    closed = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure"
    )

    assert closed.status_code == 403
    assert outbox.sent_to("first@example.test") == []
