from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_returns_the_gig_sheet_with_what_its_organizer_may_do(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_band("Band A")
        .with_piece("drum_kit")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    assert read.status_code == 200
    assert read.json()["link"] == saved.gig_sheet.link
    assert read.json()["gig_date"] == "2030-02-01"
    assert read.json()["bands"] == [{"id": saved.bands[0].id, "name": "Band A"}]
    assert read.json()["pieces"] == [
        {
            "id": saved.pieces[0].id,
            "name": "drum_kit",
            "provided_by": None,
            "band": None,
            "specs": None,
            "decisions": [],
            "wanted": None,
            "actions": ["set_who_provides", "publish_wanted"],
        }
    ]
    assert read.json()["actions"] == [
        "read_gig_sheet",
        "edit_gig_sheet",
        "edit_piece",
        "say_accepts_shared_or_brings_own",
        "copy_gig_sheet",
    ]


def test_returns_what_whoever_has_only_the_link_may_do(client: TestClient) -> None:
    saved = GigSheetBuilder().save()

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    assert read.json()["actions"] == [
        "read_gig_sheet",
        "edit_piece",
        "say_accepts_shared_or_brings_own",
    ]


def test_returns_404_when_the_link_opens_no_gig_sheet(client: TestClient) -> None:
    GigSheetBuilder().save()

    read = client.get("/gig-sheets/1")

    assert read.status_code == 404
    assert read.json() == {"code": "gig_sheet_not_found"}


def test_tells_each_piece_what_it_asks_for_and_what_whoever_asks_may_do(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .with_deadline(datetime(2030, 1, 20, tzinfo=UTC))
        .save()
    )
    link = saved.gig_sheet.link

    asked = client.get(f"/gig-sheets/{link}").json()["pieces"][0]
    sign_in(client, outbox, "organizer@example.test")
    organizer = client.get(f"/gig-sheets/{link}").json()["pieces"][0]

    assert asked["wanted"] == {
        "id": saved.wanted.id,
        "state": "open",
        "deadline": "2030-01-20T00:00:00Z",
        "replied": False,
        "tense": False,
        "deal_closed": False,
        "plan_b": None,
        "plan_b_enters": False,
    }
    assert asked["actions"] == []
    assert organizer["actions"] == ["set_who_provides"]


def test_a_piece_whose_wanted_ran_out_goes_back_to_whoever_has_the_link(
    client: TestClient, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder())
        .with_deadline(datetime(2030, 1, 10, tzinfo=UTC))
        .save()
    )
    clock.set(datetime(2030, 1, 10, 0, 0, tzinfo=UTC))

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    wanted = read.json()["pieces"][0]["wanted"]
    assert (wanted["state"], wanted["plan_b_enters"]) == ("expired", True)
    assert read.json()["pieces"][0]["actions"] == ["set_who_provides"]


def test_the_wanted_of_a_piece_carries_tension_when_its_deadline_is_near(
    client: TestClient, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder())
        .with_deadline(datetime(2030, 1, 20, tzinfo=UTC))
        .save()
    )
    link = saved.gig_sheet.link
    far = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["wanted"]
    clock.set(datetime(2030, 1, 17, 0, 0, tzinfo=UTC))

    near = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["wanted"]

    assert far["tense"] is False
    assert near["tense"] is True
    clock.set(datetime(2030, 1, 20, 0, 0, tzinfo=UTC))
    expired = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["wanted"]
    assert (expired["state"], expired["tense"]) == ("expired", False)


def test_tells_whether_anybody_replied_to_the_wanted_of_a_piece(
    client: TestClient,
) -> None:
    saved = (
        WantedBuilder().of(GigSheetBuilder()).replied_by("replier@example.test").save()
    )
    nobody = WantedBuilder().of(GigSheetBuilder()).save()

    replied = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    not_replied = client.get(f"/gig-sheets/{nobody.gig_sheet.link}")

    assert replied.json()["pieces"][0]["wanted"]["replied"] is True
    assert not_replied.json()["pieces"][0]["wanted"]["replied"] is False


def test_the_wanted_of_a_piece_says_its_deal_is_closed_once_both_accepted(
    client: TestClient,
) -> None:
    saved = (
        DealBuilder()
        .of(WantedBuilder().of(GigSheetBuilder()))
        .accepted_by_both()
        .save()
    )

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    wanted = read.json()["pieces"][0]["wanted"]
    assert (wanted["state"], wanted["deal_closed"]) == ("closed", True)
    assert wanted["plan_b_enters"] is False


def test_the_wanted_of_a_piece_with_a_deal_not_closed_yet_says_it_is_not(
    client: TestClient,
) -> None:
    saved = DealBuilder().of(WantedBuilder().of(GigSheetBuilder())).save()

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    wanted = read.json()["pieces"][0]["wanted"]
    assert (wanted["state"], wanted["deal_closed"]) == ("chosen", False)


def test_the_wanted_of_a_piece_closed_without_a_deal_says_it_has_none_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = WantedBuilder().of(GigSheetBuilder().organized_by("o@example.test")).save()
    sign_in(client, outbox, "o@example.test")
    client.post(f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/closure")

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    wanted = read.json()["pieces"][0]["wanted"]
    assert (wanted["state"], wanted["deal_closed"]) == ("closed", False)
    assert wanted["plan_b_enters"] is False


def test_the_wanted_of_a_piece_whose_deal_was_cancelled_says_it_has_none_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .of(WantedBuilder().of(GigSheetBuilder()))
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, "supplier@example.test")
    client.post(f"/deals/{saved.deal.id}/cancellation")

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")

    wanted = read.json()["pieces"][0]["wanted"]
    assert (wanted["deal_closed"], wanted["plan_b_enters"]) == (False, True)


def test_the_wanted_of_a_piece_whose_deal_was_never_reconfirmed_in_time_says_it_has_none_closed(
    client: TestClient, clock: FixedClock
) -> None:
    saved = (
        DealBuilder()
        .of(WantedBuilder().of(GigSheetBuilder()))
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC))
        .save()
    )
    before = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()
    clock.set(datetime(2030, 1, 28, tzinfo=UTC))

    after = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()

    assert before["pieces"][0]["wanted"]["deal_closed"] is True
    assert after["pieces"][0]["wanted"]["deal_closed"] is False
    assert before["pieces"][0]["wanted"]["plan_b_enters"] is False
    assert after["pieces"][0]["wanted"]["plan_b_enters"] is True
