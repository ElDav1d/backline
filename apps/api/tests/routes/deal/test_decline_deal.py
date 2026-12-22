from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from app.domain.wanted import PlanB
from tests.builders import GigSheetBuilder, SavedWanted, WantedBuilder
from tests.deal_link import deal_link_in, open_deal_link
from tests.session import sign_in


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


def test_says_whoever_was_chosen_cannot_bring_it(
    client: TestClient, outbox: Outbox
) -> None:
    chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)

    declined = client.post(f"/deals/{deal_id}/decline")

    assert declined.status_code == 200
    assert declined.json()["state"] == "declined"
    assert declined.json()["actions"] == []
    # Their link stops working, as when the choice is withdrawn.
    assert client.get(f"/deals/{deal_id}").status_code == 403


def test_tells_the_organizer_to_choose_another_reply(
    client: TestClient, outbox: Outbox
) -> None:
    saved = chosen(
        client,
        outbox,
        WantedBuilder()
        .of(
            GigSheetBuilder()
            .organized_by("organizer@example.test")
            .with_contact("Ana")
            .with_venue("La sala", "Vitoria-Gasteiz")
        )
        .for_piece("pantalla de bajo")
        .with_plan_b(PlanB(played_with="la pantalla que hay en la sala"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)

    client.post(f"/deals/{deal_id}/decline")

    sent = outbox.last_to("organizer@example.test")
    assert sent.subject == (
        "bookliner - No puede llevarla · pantalla de bajo, La sala, viernes 1"
    )
    assert sent.body == (
        "La persona que elegiste para tu «se busca» de pantalla de bajo no puede "
        "llevar su pieza al concierto del viernes 1 de febrero en La sala.\n\n"
        "Puedes elegir otra respuesta hasta el domingo 20 de enero:\n"
        f"http://localhost:3000/hojas/{saved.gig_sheet.link}/se-busca/"
        f"{saved.wanted.id}\n\n"
        "Si no eliges ninguna, entra el plan B: se toca con la pantalla que hay "
        "en la sala."
    )


def test_returns_403_when_it_was_already_said(
    client: TestClient, outbox: Outbox
) -> None:
    chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)
    client.post(f"/deals/{deal_id}/decline")

    declined = client.post(f"/deals/{deal_id}/decline")

    assert declined.status_code == 403
    assert declined.json() == {"code": "not_allowed"}
    assert client.get(f"/deals/{deal_id}").status_code == 403


def test_lists_the_reply_as_declined_for_the_organizer(
    client: TestClient, outbox: Outbox
) -> None:
    saved = chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)

    client.post(f"/deals/{deal_id}/decline")

    read = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    ).json()
    assert read["chosen"] is None
    assert read["declined"] == [saved.replies[0].id]


def test_returns_503_and_stays_chosen_when_the_email_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    chosen(
        client,
        outbox,
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test"),
    )
    deal_id, _ = deal_link_in(outbox.last_to("replier@example.test").body)
    outbox.stop_answering()

    declined = client.post(f"/deals/{deal_id}/decline")

    assert declined.status_code == 503
    assert client.get(f"/deals/{deal_id}").json()["state"] == "chosen"
