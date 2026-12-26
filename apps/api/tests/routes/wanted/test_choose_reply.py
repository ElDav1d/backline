from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    WantedBuilder,
    recorded_facts,
)
from tests.deal_link import deal_link_in, open_deal_link
from tests.session import code_in, sign_in


def test_chooses_the_reply(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    chosen = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )

    assert chosen.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "chosen"


def test_withdraws_the_choice_of_the_reply_chosen_before(
    client: TestClient, outbox: Outbox
) -> None:
    first = (
        DealBuilder()
        .of(
            WantedBuilder()
            .of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .with_contact("Ana")
            )
            .replied_by("replier.b@example.test")
        )
        .save()
    )
    replies = client.get(
        f"/gig-sheets/{first.gig_sheet.link}/wanted/{first.wanted.id}/replies"
    ).json()["replies"]
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/gig-sheets/{first.gig_sheet.link}/wanted/{first.wanted.id}/choice",
        json={"reply": replies[0]["id"]},
    )

    read = client.get(f"/deals/{first.deal.id}")
    assert read.json()["state"] == "choice_withdrawn"


def test_returns_404_when_the_reply_is_not_to_this_wanted(
    client: TestClient, outbox: Outbox
) -> None:
    other = (
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test")
        .save()
    )
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    chosen = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": other.replies[0].id},
    )

    assert chosen.status_code == 404
    assert chosen.json() == {"code": "reply_not_found"}
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "replied"


def test_accepts_the_deal_for_the_organizer(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )

    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)
    read = client.get(f"/deals/{deal_id}").json()
    assert read["organizer_accepted_at"] == "2030-01-01T12:00:00Z"
    assert read["state"] == "chosen"


def test_sends_the_deal_to_whoever_replied(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder()
            .organized_by("organizer@example.test")
            .with_contact("Ana")
            .with_venue("La sala", "Vitoria-Gasteiz")
        )
        .for_piece("pantalla de bajo")
        .replied_by(
            "replier@example.test", piece="pantalla de bajo 4×10", price="40.00"
        )
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )

    sent = outbox.last_to("replier@example.test")
    deal_id, token = deal_link_in(sent.body)
    assert sent.subject == (
        "bookliner - Ana: Te han elegido · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body == (
        "Ana, que organiza el concierto del viernes 1 de febrero en La sala, "
        "Vitoria-Gasteiz, ha elegido tu pantalla de bajo 4×10. Cobras 40 € en "
        "mano.\n\n"
        "Para cerrar el trato, ábrelo y acéptalo hasta el domingo 20 de enero:\n"
        f"http://localhost:3000/tratos/{deal_id}?token={token}\n\n"
        "Con el enlace entras sin contraseña: no lo reenvíes. Si ya no puedes "
        "llevarla, dilo desde el mismo enlace."
    )


def test_tells_whoever_was_chosen_before_that_the_choice_is_withdrawn(
    client: TestClient, outbox: Outbox
) -> None:
    first = (
        DealBuilder()
        .of(
            WantedBuilder()
            .of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .with_contact("Ana")
                .with_venue("La sala", "Vitoria-Gasteiz")
            )
            .for_piece("pantalla de bajo")
            .replied_by("replier.b@example.test")
        )
        .with_supplier("replier.a@example.test")
        .save()
    )
    replies = client.get(
        f"/gig-sheets/{first.gig_sheet.link}/wanted/{first.wanted.id}/replies"
    ).json()["replies"]
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/gig-sheets/{first.gig_sheet.link}/wanted/{first.wanted.id}/choice",
        json={"reply": replies[0]["id"]},
    )

    sent = outbox.last_to("replier.a@example.test")
    assert sent.subject == (
        "bookliner - Ana: Elección retirada · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body == (
        "Ana, que organiza el concierto del viernes 1 de febrero en La sala, ha "
        "retirado su elección: ya no hace falta tu pantalla de bajo.\n\n"
        "El enlace que te llegó ya no vale. No tienes que hacer nada."
    )


def test_returns_409_when_whoever_replied_said_they_cannot_bring_it(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    choice = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    client.put(choice, json={"reply": saved.replies[0].id})
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)
    open_deal_link(client, outbox, "replier@example.test")
    client.post(f"/deals/{deal_id}/decline")
    sign_in(client, outbox, "organizer@example.test")

    chosen = client.put(choice, json={"reply": saved.replies[0].id})

    assert chosen.status_code == 409
    assert chosen.json() == {"code": "reply_declined"}
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert read.json()["chosen"] is None


def test_chooses_another_reply_once_whoever_was_chosen_cannot_bring_it(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier.a@example.test")
        .replied_by("replier.b@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    choice = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    client.put(choice, json={"reply": saved.replies[0].id})
    deal_id, _ = deal_link_in(outbox.last_to("replier.a@example.test").body)
    open_deal_link(client, outbox, "replier.a@example.test")
    client.post(f"/deals/{deal_id}/decline")
    sign_in(client, outbox, "organizer@example.test")

    chosen = client.put(choice, json={"reply": saved.replies[1].id})

    assert chosen.status_code == 200
    assert chosen.json()["state"] == "chosen"
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert read.json()["chosen"] == saved.replies[1].id


def test_does_not_tell_whoever_is_chosen_again_that_the_choice_was_withdrawn(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    choice = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    client.put(choice, json={"reply": saved.replies[0].id})

    chosen = client.put(choice, json={"reply": saved.replies[0].id})

    assert chosen.status_code == 200
    assert len(outbox.sent_to("replier@example.test")) == 1
    assert open_deal_link(client, outbox, "replier@example.test").status_code == 200


def test_returns_429_once_the_wanted_was_chosen_too_many_times(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier.a@example.test")
        .replied_by("replier.b@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    choice = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    for turn in range(20):
        client.put(choice, json={"reply": saved.replies[turn % 2].id})

    chosen = client.put(choice, json={"reply": saved.replies[0].id})

    assert chosen.status_code == 429
    assert chosen.json() == {"code": "too_many_requests"}
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert read.json()["chosen"] == saved.replies[1].id


def test_returns_503_and_chooses_nothing_when_the_email_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    outbox.stop_answering()

    chosen = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )

    assert chosen.status_code == 503
    assert chosen.json() == {"code": "email_not_sent"}
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert read.json()["chosen"] is None


def test_leaves_the_code_of_whoever_is_chosen_working(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    client.post("/sign-in", json={"email": "replier@example.test"})
    code = code_in(outbox.last_to("replier@example.test").body)
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )

    confirmed = client.post(
        "/sign-in/code", json={"email": "replier@example.test", "code": code}
    )

    assert confirmed.status_code == 204
    assert client.get("/session").json()["email"] == "replier@example.test"


def test_returns_409_when_the_gig_sheet_does_not_say_whom_to_call(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    chosen = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )

    assert chosen.status_code == 409
    assert chosen.json() == {"code": "gig_sheet_without_whom_to_call"}
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert read.json()["chosen"] is None


def test_records_once_that_the_reply_was_chosen_however_often_it_is_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    choice = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"

    client.put(choice, json={"reply": saved.replies[0].id})
    client.put(choice, json={"reply": saved.replies[0].id})

    open_deal_link(client, outbox, "replier@example.test")
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)
    assert recorded_facts() == [
        Fact(
            FactKind.REPLY_CHOSEN,
            datetime(2030, 1, 1, 12, tzinfo=UTC),
            saved.wanted.id,
            reply_id=saved.replies[0].id,
            deal_id=deal_id,
        )
    ]
