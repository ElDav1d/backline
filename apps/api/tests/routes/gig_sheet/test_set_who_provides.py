from concurrent.futures import ThreadPoolExecutor, wait
from datetime import UTC, datetime
from typing import Any

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    WantedBuilder,
    while_the_venue_is_set_to_provide,
)
from tests.decisions import say
from tests.session import sign_in

ORGANIZER = "organizer@example.test"


def asked_sheet(replies: list[str] | None = None) -> WantedBuilder:
    """A piece being asked for, of a gig sheet with a band, with its replies."""
    builder = WantedBuilder().of(
        GigSheetBuilder().organized_by(ORGANIZER).with_band("Band A")
    )
    for reply in replies or []:
        builder = builder.replied_by(reply)
    return builder


def provide_with_a_band(client: TestClient, link: str) -> Any:
    sheet = client.get(f"/gig-sheets/{link}").json()
    piece, band = sheet["pieces"][0]["id"], sheet["bands"][0]["id"]
    return client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider",
        json={"provided_by": "band", "band": band},
    )


def test_a_band_of_the_lineup_provides_the_piece(client: TestClient) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id

    set_ = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider",
        json={"provided_by": "band", "band": band},
    )

    assert set_.status_code == 200
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["provided_by"] == "band"
    assert read.json()["pieces"][0]["band"] == band


def test_the_venue_provides_the_piece(client: TestClient) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["provided_by"] == "venue"
    assert read.json()["pieces"][0]["band"] is None


def test_returns_404_when_the_band_is_not_in_the_lineup(client: TestClient) -> None:
    other = GigSheetBuilder().with_band("Band B").save()
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    set_ = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider",
        json={"provided_by": "band", "band": other.bands[0].id},
    )

    assert set_.status_code == 404
    assert set_.json() == {"code": "band_not_found"}
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["provided_by"] is None


def test_nobody_provides_the_piece_again(client: TestClient) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider",
        json={"provided_by": "band", "band": band},
    )

    set_ = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": None}
    )

    assert set_.status_code == 200
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["provided_by"] is None
    assert read.json()["pieces"][0]["band"] is None


def test_changing_who_provides_the_piece_clears_what_the_bands_said(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )
    say(client, link, piece, saved.bands[0].id, "accepts_shared")
    before = client.get(f"/gig-sheets/{link}")
    assert len(before.json()["pieces"][0]["decisions"]) == 1

    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider",
        json={"provided_by": "band", "band": saved.bands[0].id},
    )

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == []


def test_saving_who_provides_the_piece_without_changing_it_keeps_what_the_bands_said(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )
    say(client, link, piece, saved.bands[0].id, "accepts_shared")
    before = client.get(f"/gig-sheets/{link}")
    assert len(before.json()["pieces"][0]["decisions"]) == 1

    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )

    read = client.get(f"/gig-sheets/{link}")
    assert [d["decision"] for d in read.json()["pieces"][0]["decisions"]] == [
        "accepts_shared"
    ]


def test_returns_403_to_whoever_only_has_the_link_while_the_piece_is_asked_for(
    client: TestClient,
) -> None:
    saved = asked_sheet(["replier@example.test"]).save()

    set_ = provide_with_a_band(client, saved.gig_sheet.link)

    assert set_.status_code == 403
    assert set_.json() == {"code": "not_allowed"}
    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()
    assert read["pieces"][0]["provided_by"] is None
    assert read["pieces"][0]["wanted"]["state"] == "replied"


def test_the_organizer_covers_the_piece_and_its_wanted_closes(
    client: TestClient, outbox: Outbox
) -> None:
    saved = asked_sheet().save()
    sign_in(client, outbox, ORGANIZER)

    set_ = provide_with_a_band(client, saved.gig_sheet.link)

    assert set_.status_code == 200
    piece = set_.json()["pieces"][0]
    assert piece["provided_by"] == "band"
    assert piece["wanted"]["state"] == "closed"
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "closed"


def test_covering_the_piece_tells_whoever_replied_that_it_is_no_longer_wanted(
    client: TestClient, outbox: Outbox
) -> None:
    saved = asked_sheet(["first@example.test", "second@example.test"]).save()
    sign_in(client, outbox, ORGANIZER)

    provide_with_a_band(client, saved.gig_sheet.link)

    for address in ("first@example.test", "second@example.test"):
        [sent] = outbox.sent_to(address)
        assert sent.subject == "noroadie - Ya no se busca · combo, viernes 1"
        assert "ya no necesita la pieza" in sent.body
    replies = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert replies.json()["replies"] == []


def test_covering_the_piece_closes_its_wanted_when_one_of_its_emails_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = asked_sheet(
        ["first@example.test", "second@example.test", "third@example.test"]
    ).save()
    sign_in(client, outbox, ORGANIZER)
    outbox.stop_answering_to("second@example.test")

    set_ = provide_with_a_band(client, saved.gig_sheet.link)

    assert set_.status_code == 200
    assert client.get(f"/wanted/{saved.wanted.id}").json()["state"] == "closed"
    assert len(outbox.sent_to("first@example.test")) == 1
    assert len(outbox.sent_to("third@example.test")) == 1
    replies = client.get(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/replies"
    )
    assert replies.json()["replies"] == []


def test_covering_a_piece_whose_choice_is_not_closed_withdraws_the_choice(
    client: TestClient, outbox: Outbox
) -> None:
    saved = DealBuilder().of(asked_sheet()).with_supplier("replier@example.test").save()
    sign_in(client, outbox, ORGANIZER)

    set_ = provide_with_a_band(client, saved.gig_sheet.link)

    assert set_.status_code == 200
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "choice_withdrawn"
    assert len(outbox.sent_to("replier@example.test")) == 1


def test_saying_nobody_again_does_not_close_the_wanted_nor_tell_anyone(
    client: TestClient, outbox: Outbox
) -> None:
    saved = asked_sheet(["replier@example.test"]).save()
    sign_in(client, outbox, ORGANIZER)
    link = saved.gig_sheet.link
    piece = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["id"]

    nobody = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": None}
    )

    assert nobody.status_code == 200
    assert nobody.json()["pieces"][0]["wanted"]["state"] == "replied"
    assert outbox.sent_to("replier@example.test") == []


def test_whoever_has_the_link_changes_who_provides_it_once_the_wanted_ran_out(
    client: TestClient, clock: FixedClock
) -> None:
    saved = asked_sheet(["replier@example.test"]).save()
    clock.set(datetime(2030, 1, 20, 0, 0, tzinfo=UTC))

    set_ = provide_with_a_band(client, saved.gig_sheet.link)

    assert set_.status_code == 200
    assert set_.json()["pieces"][0]["provided_by"] == "band"
    # Nothing to close, and nobody to tell.
    assert set_.json()["pieces"][0]["wanted"]["state"] == "expired"


def test_whoever_has_the_link_changes_who_provides_it_once_the_wanted_is_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = asked_sheet().save()
    sign_in(client, outbox, ORGANIZER)
    client.post(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure")
    client.cookies.clear()

    set_ = provide_with_a_band(client, saved.gig_sheet.link)

    assert set_.status_code == 200
    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    assert read.json()["pieces"][0]["provided_by"] == "band"


def test_the_last_one_counts_when_two_say_at_once_who_provides_the_piece(
    client: TestClient, clock: FixedClock
) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    with ThreadPoolExecutor() as requests:
        with while_the_venue_is_set_to_provide(saved, clock):
            asked = requests.submit(
                client.put,
                f"/gig-sheets/{link}/pieces/{piece}/provider",
                json={"provided_by": None},
            )
            # Time to reach the piece, which the other operation holds.
            waiting = wait([asked], timeout=1).not_done
        set_ = asked.result()

    assert waiting == {asked}
    assert set_.status_code == 200
    read = client.get(f"/gig-sheets/{link}").json()["pieces"][0]
    assert read["provided_by"] is None
