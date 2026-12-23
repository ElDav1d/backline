from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.gig_sheet import GigSheet
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    SavedDeal,
    WantedBuilder,
)
from tests.session import sign_in

ORGANIZER = "organizer@example.test"


def test_lists_the_gig_sheets_of_whoever_is_signed_in_with_what_a_row_needs(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by(ORGANIZER)
        .on(date(2030, 2, 1))
        .with_venue("Sala Uno", "Madrid")
        .with_piece("drum_kit")
        .with_piece("bass_cab")
        .save()
    )
    sign_in(client, outbox, ORGANIZER)

    listed = client.get("/gig-sheets")

    assert listed.status_code == 200
    assert listed.json() == {
        "upcoming": [
            {
                "link": saved.gig_sheet.link,
                "gig_date": "2030-02-01",
                "venue": "Sala Uno",
                "city": "Madrid",
                "pieces": 2,
                "resolved": 0,
                "to_mark": None,
            }
        ],
        "past": [],
    }


def test_lists_only_the_gig_sheets_the_signed_in_person_organizes(
    client: TestClient, outbox: Outbox
) -> None:
    GigSheetBuilder().organized_by("other@example.test").save()
    sign_in(client, outbox, ORGANIZER)

    listed = client.get("/gig-sheets")

    assert listed.json() == {"upcoming": [], "past": []}


def test_refuses_whoever_is_not_signed_in(client: TestClient) -> None:
    GigSheetBuilder().save()

    listed = client.get("/gig-sheets")

    assert listed.status_code == 401
    assert listed.json() == {"code": "not_signed_in"}


def test_orders_the_upcoming_from_the_nearest_and_the_past_from_the_latest(
    client: TestClient, outbox: Outbox
) -> None:
    for day in (date(2030, 3, 1), date(2029, 5, 1), date(2030, 2, 1), date(2029, 6, 1)):
        GigSheetBuilder().organized_by(ORGANIZER).on(day).save()
    sign_in(client, outbox, ORGANIZER)

    listed = client.get("/gig-sheets").json()

    assert [row["gig_date"] for row in listed["upcoming"]] == [
        "2030-02-01",
        "2030-03-01",
    ]
    assert [row["gig_date"] for row in listed["past"]] == ["2029-06-01", "2029-05-01"]


def test_a_gig_is_past_from_the_day_after_and_today_is_still_upcoming(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    GigSheetBuilder().organized_by(ORGANIZER).on(date(2030, 1, 1)).save()
    sign_in(client, outbox, ORGANIZER)
    today = client.get("/gig-sheets").json()
    clock.set(datetime(2030, 1, 1, 23, 30, tzinfo=UTC))
    # Midnight has gone by in Madrid, where the gig is.
    tomorrow = client.get("/gig-sheets").json()

    assert len(today["upcoming"]) == 1
    assert (len(tomorrow["upcoming"]), len(tomorrow["past"])) == (0, 1)


def test_counts_a_piece_somebody_provides_as_resolved(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by(ORGANIZER)
        .with_piece("drum_kit")
        .with_piece("bass_cab")
        .save()
    )
    sign_in(client, outbox, ORGANIZER)
    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces/{saved.pieces[0].id}/provider",
        json={"provided_by": "venue"},
    )

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (2, 1)


def test_counts_a_piece_a_band_brings_its_own_as_resolved(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by(ORGANIZER)
        .with_band("Band A")
        .with_piece("drum_kit")
        .save()
    )
    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces/{saved.pieces[0].id}"
        f"/decisions/{saved.bands[0].id}",
        json={
            "decision": "brings_own",
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )
    sign_in(client, outbox, ORGANIZER)

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (1, 1)


def test_does_not_count_a_piece_that_is_asked_for_even_if_a_band_brings_its_own(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by(ORGANIZER).with_band("Band A"))
        .with_deadline(datetime(2030, 1, 20, tzinfo=UTC))
        .save()
    )
    link = saved.gig_sheet.link
    band = client.get(f"/gig-sheets/{link}").json()["bands"][0]["id"]
    client.put(
        f"/gig-sheets/{link}/pieces/{saved.wanted.piece_id}/decisions/{band}",
        json={
            "decision": "brings_own",
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )
    sign_in(client, outbox, ORGANIZER)

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (1, 0)


def test_a_gig_sheet_without_pieces_has_none_of_them(
    client: TestClient, outbox: Outbox
) -> None:
    GigSheetBuilder().organized_by(ORGANIZER).save()
    sign_in(client, outbox, ORGANIZER)

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (0, 0)
    assert (row["venue"], row["city"]) == (None, None)


def test_does_not_count_a_piece_whose_wanted_ran_out_with_no_reply_even_if_a_band_brings_its_own(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by(ORGANIZER).with_band("Band A"))
        .with_deadline(datetime(2030, 1, 10, tzinfo=UTC))
        .save()
    )
    link = saved.gig_sheet.link
    band = client.get(f"/gig-sheets/{link}").json()["bands"][0]["id"]
    client.put(
        f"/gig-sheets/{link}/pieces/{saved.wanted.piece_id}/decisions/{band}",
        json={
            "decision": "brings_own",
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )
    clock.set(datetime(2030, 1, 10, 0, 0, tzinfo=UTC))
    sign_in(client, outbox, ORGANIZER)

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (1, 0)


def test_counts_a_piece_whose_wanted_ran_out_with_a_reply_when_a_band_brings_its_own(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by(ORGANIZER).with_band("Band A"))
        .with_deadline(datetime(2030, 1, 10, tzinfo=UTC))
        .replied_by("replier@example.test")
        .save()
    )
    link = saved.gig_sheet.link
    band = client.get(f"/gig-sheets/{link}").json()["bands"][0]["id"]
    client.put(
        f"/gig-sheets/{link}/pieces/{saved.wanted.piece_id}/decisions/{band}",
        json={
            "decision": "brings_own",
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )
    clock.set(datetime(2030, 1, 10, 0, 0, tzinfo=UTC))
    sign_in(client, outbox, ORGANIZER)

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (1, 1)


def a_deal_of_the_gig_on_the_1st(name: str, sheet: GigSheet | None = None) -> SavedDeal:
    gig = WantedBuilder().of(
        GigSheetBuilder().organized_by(ORGANIZER).on(date(2030, 2, 1))
    )
    if sheet is not None:
        gig = WantedBuilder().of_saved(sheet)
    return (
        DealBuilder()
        .of(gig)
        .with_supplier(f"{name[-1].lower()}@example.test")
        .named(name)
        .accepted_by_both()
        .save()
    )


def test_says_whose_outcome_is_left_to_mark_from_the_day_after_the_gig(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    first = a_deal_of_the_gig_on_the_1st("Supplier A")
    clock.set(datetime(2030, 2, 1, 10, 0, tzinfo=UTC))
    sign_in(client, outbox, ORGANIZER)
    on_the_day = client.get("/gig-sheets").json()
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))

    day_after = client.get("/gig-sheets").json()

    assert on_the_day["upcoming"][0]["to_mark"] is None
    assert day_after["past"][0]["to_mark"] == {
        "name": "Supplier A",
        "deal": first.deal.id,
    }


def test_names_the_first_to_mark_and_then_the_next(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    first = a_deal_of_the_gig_on_the_1st("Supplier A")
    second = a_deal_of_the_gig_on_the_1st("Supplier B", first.gig_sheet)
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    sign_in(client, outbox, ORGANIZER)
    before = client.get("/gig-sheets").json()["past"][0]["to_mark"]

    client.post(f"/deals/{first.deal.id}/outcome", json={"outcome": "fulfilled"})
    after_the_first = client.get("/gig-sheets").json()["past"][0]["to_mark"]
    client.post(f"/deals/{second.deal.id}/outcome", json={"outcome": "fulfilled"})
    after_the_second = client.get("/gig-sheets").json()["past"][0]["to_mark"]

    assert before == {"name": "Supplier A", "deal": first.deal.id}
    assert after_the_first == {"name": "Supplier B", "deal": second.deal.id}
    assert after_the_second is None


def test_says_nothing_to_mark_XX(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    gig = GigSheetBuilder().organized_by(ORGANIZER).on(date(2030, 2, 1))
    DealBuilder().of(WantedBuilder().of(gig)).save()
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    sign_in(client, outbox, ORGANIZER)

    row = client.get("/gig-sheets").json()["past"][0]

    assert row["to_mark"] is None


def test_tells_to_mark_only_to_the_organizer_of_the_gig(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    a_deal_of_the_gig_on_the_1st("Supplier A")
    clock.set(datetime(2030, 2, 2, 10, 0, tzinfo=UTC))
    sign_in(client, outbox, "a@example.test")

    listed = client.get("/gig-sheets").json()

    assert listed == {"upcoming": [], "past": []}


def test_counts_a_piece_whose_deal_is_closed_as_the_gig_sheet_does(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(WantedBuilder().of(GigSheetBuilder().organized_by(ORGANIZER)))
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, ORGANIZER)

    sheet = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()
    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert sheet["pieces"][0]["wanted"]["deal_closed"] is True
    assert (row["pieces"], row["resolved"]) == (1, 1)


def test_does_not_count_a_piece_whose_deal_was_cancelled(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .of(WantedBuilder().of(GigSheetBuilder().organized_by(ORGANIZER)))
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, "supplier@example.test")
    client.post(f"/deals/{saved.deal.id}/cancellation")
    sign_in(client, outbox, ORGANIZER)

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (1, 0)


def test_does_not_count_a_piece_whose_deal_was_never_reconfirmed_in_time(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    DealBuilder().of(
        WantedBuilder().of(GigSheetBuilder().organized_by(ORGANIZER))
    ).accepted_by_both().to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC)).save()
    sign_in(client, outbox, ORGANIZER)
    clock.set(datetime(2030, 1, 28, tzinfo=UTC))

    row = client.get("/gig-sheets").json()["upcoming"][0]

    assert (row["pieces"], row["resolved"]) == (1, 0)
