"""Erasing by hand what somebody asks to be erased, with `tools.erase`, as
whoever runs it and whoever opens the product afterwards see it."""

from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    SavedDeal,
    WantedBuilder,
    address_of_deal_link,
    everything_kept,
)
from tests.deal_link import deal_link_in
from tests.decisions import say
from tests.session import sign_in
from tools.erase import run
from tools.example_gigs import load

ORGANIZER = "organizer@example.test"
SUPPLIER = "supplier@example.test"
OTHER_SUPPLIER = "another@example.test"


class Terminal:
    """Where `tools.erase` writes and asks: it keeps what was said, and gives
    the same answer to whatever it asks."""

    def __init__(self, answer: str = "borrar") -> None:
        self._answer = answer
        self.said: list[str] = []
        self.asked: list[str] = []

    def say(self, line: str) -> None:
        self.said.append(line)

    def ask(self, question: str) -> str:
        self.asked.append(question)
        return self._answer


def erase(
    database_url: str, clock: FixedClock, *args: str, answer: str = "borrar"
) -> Terminal:
    terminal = Terminal(answer)
    run(list(args), database_url, clock, ask=terminal.ask, say=terminal.say)
    return terminal


def gig_sheet_with_a_closed_deal() -> SavedDeal:
    """A gig sheet of `ORGANIZER` whose deal with `SUPPLIER` is closed and
    reconfirmed."""
    gig_sheet = (
        GigSheetBuilder()
        .organized_by(ORGANIZER)
        .with_venue("Venue A", "Alicante")
        .with_contact("Organizer A")
        .with_band("Band A")
    )
    wanted = (
        WantedBuilder()
        .of(gig_sheet)
        .replied_by(OTHER_SUPPLIER, piece="combo of another")
    )
    return (
        DealBuilder()
        .of(wanted)
        .with_supplier(SUPPLIER)
        .named("Supplier A")
        .replying("combo of Supplier A", "call 600 000 000")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 25, tzinfo=UTC))
        .reconfirmed_at(datetime(2030, 1, 20, tzinfo=UTC))
        .save()
    )


def test_erasing_a_gig_sheet_removes_it_with_all_that_hangs_from_it(
    client: TestClient, clock: FixedClock, database_url: str
) -> None:
    saved = gig_sheet_with_a_closed_deal()
    link = saved.gig_sheet.link
    other = GigSheetBuilder().organized_by(ORGANIZER).with_band("Band B").save()
    bands = client.get(f"/gig-sheets/{link}").json()["bands"]
    piece = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["id"]
    say(client, link, piece, bands[0]["id"], "brings_own")

    terminal = erase(database_url, clock, "gig-sheet", link)

    assert client.get(f"/gig-sheets/{link}").status_code == 404
    assert client.get(f"/wanted/{saved.wanted.id}").status_code == 404
    assert client.get(f"/gig-sheets/{other.gig_sheet.link}").status_code == 200
    kept = everything_kept()
    for erased in (link, "Organizer A", "611 111 111", "Supplier A", SUPPLIER):
        assert erased not in kept
    assert "2030-02-01, Venue A" in "\n".join(terminal.said)


def test_says_what_and_how_much_and_erases_nothing_unless_confirmed(
    client: TestClient, clock: FixedClock, database_url: str
) -> None:
    saved = gig_sheet_with_a_closed_deal()

    terminal = erase(database_url, clock, "email", ORGANIZER, answer="s")

    assert client.get(f"/gig-sheets/{saved.gig_sheet.link}").status_code == 200
    assert len(terminal.asked) == 1
    said = "\n".join(terminal.said)
    for line in (
        "Hojas: 1",
        "Bandas: 1",
        "Piezas: 1",
        "«Se busca»: 1",
        "Respuestas: 2",
        "Tratos: 1",
        "No se ha borrado nada.",
    ):
        assert line in said


def test_erasing_an_address_leaves_no_email_name_nor_phone_of_it_anywhere(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    saved = gig_sheet_with_a_closed_deal()
    own = (
        GigSheetBuilder()
        .organized_by(SUPPLIER)
        .with_contact("Supplier A", "600 000 000")
        .save()
    )
    replied = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by(ORGANIZER))
        .replied_by(SUPPLIER, piece="Supplier A, 600 000 000", specs="Supplier A")
        .save()
    )
    clock.advance(days=40)
    sign_in(client, outbox, ORGANIZER)
    client.post(
        f"/deals/{saved.deal.id}/outcome",
        json={
            "outcome": "failed",
            "reasons": ["arrived_late"],
            "note": "Supplier A, 600 000 000, came late",
        },
    ).raise_for_status()
    sign_in(client, outbox, SUPPLIER)
    client.post(
        f"/deals/{saved.deal.id}/outcome",
        json={
            "outcome": "failed",
            "reasons": ["not_paid"],
            "note": "I am Supplier A, call me on 600 000 000",
        },
    ).raise_for_status()
    session = dict(client.cookies)
    client.post("/sign-in", json={"email": SUPPLIER})

    erase(database_url, clock, "email", "Supplier@example.test")

    kept = everything_kept()
    for erased in (SUPPLIER, "Supplier A", "600 000 000"):
        assert erased not in kept
    client.cookies.update(session)
    assert client.get("/gig-sheets").status_code == 401
    assert client.get(f"/gig-sheets/{own.gig_sheet.link}").status_code == 404
    sign_in(client, outbox, ORGANIZER)
    deal = client.get(f"/deals/{saved.deal.id}").json()
    assert (deal["supplier_name"], deal["supplier_phone"]) == (None, None)
    wanted = replied.wanted
    replies = client.get(
        f"/gig-sheets/{replied.gig_sheet.link}/wanted/{wanted.id}/replies"
    )
    assert replies.json()["replies"] == []


def test_whoever_organizes_still_lists_their_gigs_once_the_supplier_is_erased(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    saved = gig_sheet_with_a_closed_deal()

    terminal = erase(database_url, clock, "email", SUPPLIER)

    clock.advance(days=40)
    sign_in(client, outbox, ORGANIZER)
    listed = client.get("/gig-sheets")
    assert listed.status_code == 200
    assert [(gig["link"], gig["to_mark"]) for gig in listed.json()["past"]] == [
        (saved.gig_sheet.link, None)
    ]
    assert "Avisa a quien organiza" in "\n".join(terminal.said)


def test_a_reply_that_waits_to_be_accepted_cannot_be_chosen_again_once_erased(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by(ORGANIZER).with_contact("Organizer A"))
        .replied_by(SUPPLIER)
        .replied_by(OTHER_SUPPLIER)
        .save()
    )
    path = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}"
    chosen, other = (reply.id for reply in saved.replies)
    sign_in(client, outbox, ORGANIZER)
    client.put(f"{path}/choice", json={"reply": chosen}).raise_for_status()
    _, token = deal_link_in(outbox.last_to(SUPPLIER).body)

    erase(database_url, clock, "email", SUPPLIER)

    replies = client.get(f"{path}/replies").json()
    assert (replies["chosen"], replies["declined"]) == (None, [chosen])
    assert client.put(f"{path}/choice", json={"reply": other}).status_code == 200
    assert address_of_deal_link(token) is None


def test_the_example_gigs_stay_also_when_their_organizer_is_erased(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    examples = load(database_url, ORGANIZER, clock)

    terminal = erase(database_url, clock, "email", ORGANIZER)

    sign_in(client, outbox, ORGANIZER)
    upcoming = client.get("/gig-sheets").json()["upcoming"]
    assert [gig["link"] for gig in upcoming] == examples
    assert "conciertos de ejemplo" in "\n".join(terminal.said)


def test_refuses_to_erase_an_example_gig_by_its_link(
    client: TestClient, clock: FixedClock, database_url: str
) -> None:
    link = load(database_url, ORGANIZER, clock)[0]

    with pytest.raises(SystemExit):
        erase(database_url, clock, "gig-sheet", link)

    assert client.get(f"/gig-sheets/{link}").status_code == 200


def test_says_so_and_asks_nothing_when_there_is_nothing_of_an_address(
    clock: FixedClock, database_url: str
) -> None:
    terminal = erase(database_url, clock, "email", "nobody@example.test")

    assert terminal.asked == []
    assert terminal.said == ["No hay nada que borrar."]
