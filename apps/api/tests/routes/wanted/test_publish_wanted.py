from concurrent.futures import ThreadPoolExecutor, wait
from datetime import UTC, datetime
from typing import Any

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from tests.builders import (
    GigSheetBuilder,
    WantedBuilder,
    recorded_facts,
    while_the_venue_is_set_to_provide,
)
from tests.session import sign_in

OTHER_PLAN_B = {"played_with": "Con el combo de la sala"}


def publish(
    client: TestClient,
    link: str,
    piece: int,
    deadline: str = "2030-01-20T18:00:00Z",
    plan_b: dict[str, object] | None = None,
) -> Any:
    return client.post(
        f"/gig-sheets/{link}/pieces/{piece}/wanted",
        json={
            "deadline": deadline,
            "plan_b": OTHER_PLAN_B if plan_b is None else plan_b,
        },
    )


def test_publishes_an_open_wanted_for_the_piece(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("amp_head")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    published = publish(client, saved.gig_sheet.link, saved.pieces[0].id)

    assert published.status_code == 201
    client.cookies.clear()
    read = client.get(f"/wanted/{published.json()['id']}")
    assert read.json() == {
        "id": published.json()["id"],
        "piece": "amp_head",
        "gig_date": "2030-02-01",
        "deadline": "2030-01-20T18:00:00Z",
        "actions": ["read_wanted", "reply"],
    }


def test_the_gig_sheet_tells_the_deadline_and_the_plan_b_of_the_piece(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_band("Band A")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    publish(
        client,
        saved.gig_sheet.link,
        saved.pieces[0].id,
        plan_b={"provided_by": "band", "band": saved.bands[0].id},
    )

    piece = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]
    assert piece["wanted"]["state"] == "open"
    assert piece["wanted"]["deadline"] == "2030-01-20T18:00:00Z"
    assert piece["wanted"]["plan_b"] == {
        "provided_by": "band",
        "band": saved.bands[0].id,
        "played_with": None,
    }
    assert piece["actions"] == ["set_who_provides"]


def test_the_plan_b_can_be_the_venue_or_what_it_is_played_with(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .with_piece("combo")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link = saved.gig_sheet.link

    publish(client, link, saved.pieces[0].id, plan_b={"provided_by": "venue"})
    publish(client, link, saved.pieces[1].id)

    pieces = client.get(f"/gig-sheets/{link}").json()["pieces"]
    assert pieces[0]["wanted"]["plan_b"] == {
        "provided_by": "venue",
        "band": None,
        "played_with": None,
    }
    assert pieces[1]["wanted"]["plan_b"] == {
        "provided_by": None,
        "band": None,
        "played_with": "Con el combo de la sala",
    }


def test_returns_422_without_a_plan_b(client: TestClient, outbox: Outbox) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_band("Band A")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    nothing = client.post(
        f"/gig-sheets/{link}/pieces/{piece}/wanted",
        json={"deadline": "2030-01-20T18:00:00Z"},
    )
    empty = publish(client, link, piece, plan_b={})
    both = publish(
        client,
        link,
        piece,
        plan_b={"provided_by": "venue", "played_with": "Con el combo"},
    )
    no_band = publish(client, link, piece, plan_b={"provided_by": "band"})
    blank = publish(client, link, piece, plan_b={"played_with": "   "})

    for answer in (nothing, empty, both, no_band, blank):
        assert answer.status_code == 422
        assert answer.json() == {"code": "validation_failed"}
    pieces = client.get(f"/gig-sheets/{link}").json()["pieces"]
    assert pieces[0]["wanted"] is None


def test_returns_422_without_a_deadline(client: TestClient, outbox: Outbox) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    published = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces/{saved.pieces[0].id}/wanted",
        json={"plan_b": OTHER_PLAN_B},
    )

    assert published.status_code == 422
    assert published.json() == {"code": "validation_failed"}
    pieces = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"]
    assert pieces[0]["wanted"] is None


def test_returns_422_when_the_deadline_is_before_today(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    published = publish(
        client, saved.gig_sheet.link, saved.pieces[0].id, "2029-12-31T22:00:00Z"
    )

    assert published.status_code == 422
    assert published.json() == {"code": "deadline_out_of_range"}
    pieces = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"]
    assert pieces[0]["wanted"] is None


def test_returns_422_when_the_deadline_is_after_the_day_of_the_gig(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    published = publish(
        client, saved.gig_sheet.link, saved.pieces[0].id, "2030-02-01T23:30:00Z"
    )

    assert published.status_code == 422
    assert published.json() == {"code": "deadline_out_of_range"}


def test_accepts_today_and_the_day_of_the_gig_at_the_venue(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .with_piece("combo")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link = saved.gig_sheet.link

    today = publish(client, link, saved.pieces[0].id, "2030-01-01T22:59:00Z")
    gig_day = publish(client, link, saved.pieces[1].id, "2030-02-01T22:59:00Z")

    assert today.status_code == 201
    assert gig_day.status_code == 201


def test_returns_404_when_the_band_of_the_plan_b_is_not_in_the_lineup(
    client: TestClient, outbox: Outbox
) -> None:
    other = GigSheetBuilder().with_band("Band B").save()
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    published = publish(
        client,
        saved.gig_sheet.link,
        saved.pieces[0].id,
        plan_b={"provided_by": "band", "band": other.bands[0].id},
    )

    assert published.status_code == 404
    assert published.json() == {"code": "band_not_found"}


def test_returns_403_to_whoever_only_has_the_link(client: TestClient) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()

    published = publish(client, saved.gig_sheet.link, saved.pieces[0].id)

    assert published.status_code == 403
    assert published.json() == {"code": "not_allowed"}
    pieces = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"]
    assert pieces[0]["wanted"] is None


def test_returns_403_while_the_piece_has_a_wanted_that_admits_replies(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    piece = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]["id"]

    published = publish(client, saved.gig_sheet.link, piece)

    assert published.status_code == 403
    assert published.json() == {"code": "not_allowed"}
    still = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]
    assert still["wanted"]["id"] == saved.wanted.id


def test_publishes_another_once_the_wanted_ran_out_or_was_closed(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .with_deadline(datetime(2030, 1, 10, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link = saved.gig_sheet.link
    piece = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["id"]
    clock.set(datetime(2030, 1, 11, 12, 0, tzinfo=UTC))

    after_expiring = publish(client, link, piece, "2030-01-20T18:00:00Z")
    client.post(f"/gig-sheets/{link}/wanted/{after_expiring.json()['id']}/closure")
    after_closing = publish(client, link, piece, "2030-01-25T18:00:00Z")

    assert after_expiring.status_code == 201
    assert after_closing.status_code == 201
    assert after_closing.json()["id"] != after_expiring.json()["id"]
    latest = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["wanted"]
    assert latest["id"] == after_closing.json()["id"]
    assert latest["deadline"] == "2030-01-25T18:00:00Z"


def test_the_public_answer_does_not_carry_the_plan_b(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    published = publish(client, saved.gig_sheet.link, saved.pieces[0].id)
    client.cookies.clear()

    read = client.get(f"/wanted/{published.json()['id']}")

    assert "Con el combo de la sala" not in read.text
    assert "plan_b" not in read.text


def test_returns_409_when_the_piece_is_already_covered(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )

    published = publish(client, link, piece)

    assert published.status_code == 409
    assert published.json() == {"code": "piece_covered"}
    pieces = client.get(f"/gig-sheets/{link}").json()["pieces"]
    assert pieces[0]["wanted"] is None


def test_returns_409_when_the_piece_is_being_covered_at_once(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("cabinet")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    with ThreadPoolExecutor() as requests:
        with while_the_venue_is_set_to_provide(saved, clock):
            asked = requests.submit(publish, client, link, piece)
            # Time to reach the piece, which the other operation holds.
            waiting = wait([asked], timeout=1).not_done
        published = asked.result()

    assert waiting == {asked}
    assert published.status_code == 409
    assert published.json() == {"code": "piece_covered"}
    read = client.get(f"/gig-sheets/{link}").json()["pieces"][0]
    assert read["provided_by"] == "venue"
    assert read["wanted"] is None


def test_records_when_the_wanted_was_published(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("amp_head")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    published = publish(client, saved.gig_sheet.link, saved.pieces[0].id).json()

    assert client.get(f"/wanted/{published['id']}").status_code == 200
    assert recorded_facts() == [
        Fact(
            FactKind.WANTED_PUBLISHED,
            datetime(2030, 1, 1, 12, tzinfo=UTC),
            published["id"],
        )
    ]
