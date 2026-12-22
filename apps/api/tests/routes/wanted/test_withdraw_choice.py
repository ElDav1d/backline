from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_leaves_the_wanted_without_a_chosen_reply(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    withdrawn = client.delete(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    )

    assert withdrawn.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "replied"
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "choice_withdrawn"


def test_tells_whoever_was_chosen(client: TestClient, outbox: Outbox) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder()
            .of(GigSheetBuilder().organized_by("organizer@example.test"))
            .for_piece("pantalla de bajo")
        )
        .with_supplier("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    client.delete(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice")

    sent = outbox.last_to("replier@example.test")
    assert sent.subject == (
        "bookliner - Elección retirada · pantalla de bajo, viernes 1"
    )
    assert sent.body == (
        "Quien organiza el concierto del viernes 1 de febrero, ha retirado su "
        "elección: ya no hace falta tu pantalla de bajo.\n\n"
        "El enlace que te llegó ya no vale. No tienes que hacer nada."
    )


def test_returns_503_and_keeps_the_choice_when_the_email_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    outbox.stop_answering()

    withdrawn = client.delete(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    )

    assert withdrawn.status_code == 503
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "chosen"
