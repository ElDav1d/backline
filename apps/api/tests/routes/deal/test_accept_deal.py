from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    SavedWanted,
    WantedBuilder,
    addresses_of_replies,
    recorded_facts,
)
from tests.deal_link import deal_link_in, open_deal_link
from tests.session import sign_in

SUPPLIER = {"name": "Supplier A", "phone": "600 000 000"}


def chosen(client: TestClient, outbox: Outbox, wanted: WantedBuilder) -> SavedWanted:
    """Whoever organizes chooses the first reply, and its author opens the link
    of the email."""
    saved = wanted.save()
    sign_in(client, outbox, saved.gig_sheet.organizer)
    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )
    open_deal_link(client, outbox, saved.replies[0].email)
    return saved


def deal_of(outbox: Outbox, email: str) -> int:
    deal_id, _ = deal_link_in(outbox.sent_to(email)[0].body)
    return deal_id


def test_keeps_when_the_organizer_accepted(client: TestClient, outbox: Outbox) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    accepted = client.post(f"/deals/{saved.deal.id}/acceptance")

    assert accepted.status_code == 200
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["organizer_accepted_at"] == "2030-01-01T12:00:00Z"
    assert read["state"] == "chosen"


def test_closes_the_deal_once_whoever_was_chosen_accepts(
    client: TestClient, outbox: Outbox
) -> None:
    chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id = deal_of(outbox, "replier@example.test")

    accepted = client.post(f"/deals/{deal_id}/acceptance", json=SUPPLIER)

    assert accepted.status_code == 200
    assert accepted.json()["state"] == "closed"
    read = client.get(f"/deals/{deal_id}")
    assert read.json()["supplier_accepted_at"] == "2030-01-01T12:00:00Z"


def test_returns_422_when_whoever_was_chosen_gives_no_phone(
    client: TestClient, outbox: Outbox
) -> None:
    chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id = deal_of(outbox, "replier@example.test")

    accepted = client.post(
        f"/deals/{deal_id}/acceptance", json={"name": "Supplier A", "phone": " "}
    )

    assert accepted.status_code == 422
    assert accepted.json() == {"code": "whom_to_call_missing"}
    assert client.get(f"/deals/{deal_id}").json()["state"] == "chosen"


def test_returns_422_when_whoever_was_chosen_gives_no_name(
    client: TestClient, outbox: Outbox
) -> None:
    chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id = deal_of(outbox, "replier@example.test")

    accepted = client.post(
        f"/deals/{deal_id}/acceptance", json={"phone": "600 000 000"}
    )

    assert accepted.status_code == 422
    assert accepted.json() == {"code": "whom_to_call_missing"}
    assert client.get(f"/deals/{deal_id}").json()["state"] == "chosen"


def test_takes_a_spanish_phone_after_refusing_one_of_another_country(
    client: TestClient, outbox: Outbox
) -> None:
    chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id = deal_of(outbox, "replier@example.test")
    acceptance = f"/deals/{deal_id}/acceptance"

    refused = client.post(acceptance, json={**SUPPLIER, "phone": "+33 611 111 111"})
    state_after_refusing = client.get(f"/deals/{deal_id}").json()["state"]
    accepted = client.post(acceptance, json={**SUPPLIER, "phone": "0034 611 111 111"})

    assert refused.status_code == 422
    assert refused.json() == {"code": "phone_not_valid"}
    assert state_after_refusing == "chosen"
    assert accepted.status_code == 200
    assert accepted.json()["supplier_phone"] == "0034 611 111 111"


def lineup() -> GigSheetBuilder:
    return (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_contact("Ana")
        .with_venue("La sala", "Vitoria-Gasteiz")
        .with_address("Calle Mayor, 12")
        .with_band("Band A")
        .with_band("Band B")
        .on(date(2030, 2, 1))
    )


def sharing(client: TestClient, saved: SavedWanted) -> None:
    """Both bands say the piece is good for them, and the deal does not name them."""
    sheet = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()
    for band in sheet["bands"]:
        client.put(
            f"/gig-sheets/{saved.gig_sheet.link}/pieces/{saved.wanted.piece_id}"
            f"/decisions/{band['id']}",
            json={
                "decision": "accepts_shared",
                "declared_by": "Alguien",
                "declared_role": "voz",
            },
        )


def closed(client: TestClient, outbox: Outbox, wanted: WantedBuilder) -> SavedWanted:
    saved = wanted.save()
    sharing(client, saved)
    sign_in(client, outbox, saved.gig_sheet.organizer)
    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )
    open_deal_link(client, outbox, saved.replies[0].email)
    client.post(
        f"/deals/{deal_of(outbox, saved.replies[0].email)}/acceptance", json=SUPPLIER
    )
    return saved


def pantalla(gig_sheet: GigSheetBuilder) -> WantedBuilder:
    return (
        WantedBuilder()
        .of(gig_sheet)
        .for_piece("pantalla de bajo")
        .replied_by(
            "replier@example.test",
            piece="pantalla de bajo 4×10",
            specs="a 8 Ω. Con ruedas.",
            price="40.00",
        )
        .replied_by("other@example.test")
    )


def test_sends_the_organizer_what_was_agreed(
    client: TestClient, outbox: Outbox
) -> None:
    closed(client, outbox, pantalla(lineup()))

    sent = outbox.last_to("organizer@example.test")
    deal_id = deal_of(outbox, "replier@example.test")
    assert sent.subject == (
        "noroadie - Supplier A: Trato cerrado · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body == (
        "Supplier A ha aceptado el trato: lleva su pantalla de bajo a La sala. "
        "Queda "
        "registrado, con la fecha de hoy, martes 1 de enero.\n\n"
        "Lo acordado:\n"
        "La pieza: pantalla de bajo 4×10, a 8 Ω. Con ruedas.\n"
        "Dónde: La sala, Calle Mayor, 12, Vitoria-Gasteiz.\n"
        "Entrega y recogida: antes de la prueba de sonido y al acabar. Las horas "
        "las fijas tú unos días antes, y Supplier A las reconfirma.\n"
        "El dinero: 40 €, en mano al entregar. Se los pagas tú a Supplier A.\n"
        "Si algo se rompe, respondes tú.\n"
        "A quién llamar: Supplier A, 600 000 000.\n\n"
        f"El trato, siempre al día:\nhttp://localhost:3000/tratos/{deal_id}\n\n"
        "Guarda este correo: es tu copia de lo acordado."
    )


def test_sends_whoever_rents_it_whom_to_call(
    client: TestClient, outbox: Outbox
) -> None:
    closed(client, outbox, pantalla(lineup()))

    sent = outbox.last_to("replier@example.test")
    assert sent.subject == (
        "noroadie - Ana: Trato cerrado · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body.startswith(
        "Has aceptado el trato. Queda registrado a tu nombre, con tu correo y la "
        "fecha de hoy, martes 1 de enero.\n\n"
    )
    assert (
        "\nEl dinero: 40 €, en mano al entregar. Te los paga Ana, que organiza.\n"
        "Si algo se rompe, responde Ana.\n"
        "A quién llamar: Ana, 611 111 111.\n"
    ) in sent.body
    assert (
        "Las horas se fijan unos días antes, y te pediremos que las reconfirmes."
        in sent.body
    )


def test_tells_whoever_was_not_chosen_that_there_is_a_deal(
    client: TestClient, outbox: Outbox
) -> None:
    closed(client, outbox, pantalla(lineup()))

    sent = outbox.last_to("other@example.test")
    assert sent.subject == (
        "noroadie - Ana: Trato con otra persona · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body == (
        "Gracias por responder al «se busca» de pantalla de bajo para el viernes "
        "1 de febrero en La sala, Vitoria-Gasteiz.\n\n"
        "Quien organiza ha cerrado el trato con otra persona. No tienes que hacer "
        "nada."
    )


def test_does_not_tell_whoever_said_they_cannot_bring_it(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_contact("Ana")
        )
        .replied_by("declined@example.test")
        .replied_by("replier@example.test")
        .save()
    )
    choice = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice"
    sign_in(client, outbox, "organizer@example.test")
    client.put(choice, json={"reply": saved.replies[0].id})
    open_deal_link(client, outbox, "declined@example.test")
    client.post(f"/deals/{deal_of(outbox, 'declined@example.test')}/decline")
    sign_in(client, outbox, "organizer@example.test")
    client.put(choice, json={"reply": saved.replies[1].id})
    open_deal_link(client, outbox, "replier@example.test")

    client.post(
        f"/deals/{deal_of(outbox, 'replier@example.test')}/acceptance", json=SUPPLIER
    )

    subjects = [email.subject for email in outbox.sent_to("declined@example.test")]
    assert not any("Trato con otra persona" in subject for subject in subjects)


def test_closes_the_wanted_to_replies(client: TestClient, outbox: Outbox) -> None:
    saved = closed(client, outbox, pantalla(lineup()))

    read = client.get(f"/wanted/{saved.wanted.id}")
    assert read.status_code == 403
    assert read.json() == {"code": "wanted_closed_by_deal"}


def test_leaves_the_link_of_the_email_signing_nobody_in(
    client: TestClient, outbox: Outbox
) -> None:
    closed(client, outbox, pantalla(lineup()))
    client.delete("/session")

    deal_id, token = deal_link_in(outbox.sent_to("replier@example.test")[0].body)

    opened = client.post(f"/deals/{deal_id}/link", json={"token": token})

    assert opened.status_code == 400
    assert opened.json() == {"code": "link_expired"}
    assert client.get("/session").status_code == 401


def test_closes_the_deal_and_tells_the_rest_when_an_email_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = chosen(client, outbox, pantalla(lineup()))
    deal_id = deal_of(outbox, "replier@example.test")
    # The second email of the closing, the one to whoever organizes.
    outbox.stop_answering_to("organizer@example.test")

    accepted = client.post(f"/deals/{deal_id}/acceptance", json=SUPPLIER)

    assert accepted.status_code == 200
    assert client.get(f"/deals/{deal_id}").json()["state"] == "closed"
    assert outbox.last_to("other@example.test").subject.startswith(
        "noroadie - Ana: Trato con otra persona"
    )
    assert client.get(f"/wanted/{saved.wanted.id}").json() == {
        "code": "wanted_closed_by_deal"
    }


def test_no_longer_lists_the_reply_as_chosen_once_the_deal_is_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = closed(client, outbox, pantalla(lineup()))

    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )

    assert read.json()["chosen"] is None


def test_forgets_the_address_of_whoever_was_not_chosen(
    client: TestClient, outbox: Outbox
) -> None:
    saved = chosen(client, outbox, pantalla(lineup()))
    deal_id = deal_of(outbox, "replier@example.test")

    client.post(f"/deals/{deal_id}/acceptance", json=SUPPLIER)

    # A reply without a deal goes whole; the one of the deal keeps its address.
    assert addresses_of_replies(saved.wanted.id) == {
        saved.replies[0].id: "replier@example.test"
    }
    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert [reply["id"] for reply in read.json()["replies"]] == [saved.replies[0].id]


def test_records_once_that_the_deal_was_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id = deal_of(outbox, "replier@example.test")

    client.post(f"/deals/{deal_id}/acceptance", json=SUPPLIER)
    client.post(f"/deals/{deal_id}/acceptance", json=SUPPLIER)

    assert client.get(f"/deals/{deal_id}").json()["state"] == "closed"
    closed = [fact for fact in recorded_facts() if fact.kind == FactKind.DEAL_CLOSED]
    assert closed == [
        Fact(
            FactKind.DEAL_CLOSED,
            datetime(2030, 1, 1, 12, tzinfo=UTC),
            saved.wanted.id,
            reply_id=saved.replies[0].id,
            deal_id=deal_id,
        )
    ]
