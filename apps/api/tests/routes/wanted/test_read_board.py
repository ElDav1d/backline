from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in

DEADLINE = datetime(2030, 1, 20, tzinfo=UTC)


def sheet_in(city: str, *, on: date = date(2030, 2, 1)) -> GigSheetBuilder:
    return (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .on(on)
        .with_venue("Sala Sirena", city)
        .with_address("Calle Escondida, 1")
        .with_contact("Celedonia Contacto")
    )


def test_tells_the_piece_the_day_and_the_venue_and_nothing_else(
    client: TestClient,
) -> None:
    saved = (
        WantedBuilder()
        .of(sheet_in("Bilbao").with_band("Band A"))
        .for_piece("Amplificador de bajo", "300 W, con altavoz de 4x10")
        .with_deadline(DEADLINE)
        .replied_by("replier@example.test")
        .save()
    )

    read = client.get("/board/bilbao")

    assert read.status_code == 200
    answer = read.json()
    assert set(answer) == {"key", "city", "wanted"}
    assert answer["key"] == "bilbao"
    assert answer["city"] == "Bilbao"
    assert answer["wanted"] == [
        {
            "id": saved.wanted.id,
            "piece": "Amplificador de bajo",
            "gig_date": "2030-02-01",
            "venue": "Sala Sirena",
            "deadline": "2030-01-20T00:00:00Z",
            "actions": ["read_wanted", "reply"],
        }
    ]


def test_lists_only_the_wanted_that_anyone_may_read(
    client: TestClient, clock: FixedClock
) -> None:
    alone = WantedBuilder().of(sheet_in("Bilbao")).save()
    replied = WantedBuilder().of(sheet_in("Bilbao")).replied_by("a@example.test").save()
    chosen = DealBuilder().of(WantedBuilder().of(sheet_in("Bilbao"))).save()
    DealBuilder().of(WantedBuilder().of(sheet_in("Bilbao"))).accepted_by_both().save()
    WantedBuilder().of(sheet_in("Bilbao")).closed_at(
        datetime(2030, 1, 14, tzinfo=UTC)
    ).save()
    WantedBuilder().of(sheet_in("Bilbao")).with_deadline(
        datetime(2030, 1, 15, tzinfo=UTC)
    ).save()

    clock.set(datetime(2030, 1, 15, tzinfo=UTC))
    read = client.get("/board/bilbao")

    assert [one["id"] for one in read.json()["wanted"]] == [
        alone.wanted.id,
        replied.wanted.id,
        chosen.wanted.id,
    ]


def test_puts_the_nearest_gig_first_and_then_the_one_published_before(
    client: TestClient,
) -> None:
    later = WantedBuilder().of(sheet_in("Bilbao", on=date(2030, 3, 1))).save()
    first = WantedBuilder().of(sheet_in("Bilbao", on=date(2030, 2, 1))).save()
    second = WantedBuilder().of(sheet_in("Bilbao", on=date(2030, 2, 1))).save()

    read = client.get("/board/bilbao")

    assert [one["id"] for one in read.json()["wanted"]] == [
        first.wanted.id,
        second.wanted.id,
        later.wanted.id,
    ]


def test_joins_the_ways_to_write_a_city_under_the_most_repeated_one(
    client: TestClient,
) -> None:
    WantedBuilder().of(sheet_in("VALÈNCIA")).save()
    WantedBuilder().of(sheet_in("Valencia")).save()
    WantedBuilder().of(sheet_in("Valencia")).save()
    WantedBuilder().of(sheet_in("Bilbao")).save()

    read = client.get("/board/VALENCIA")

    answer = read.json()
    assert answer["key"] == "valencia"
    assert answer["city"] == "Valencia"
    assert len(answer["wanted"]) == 3


def test_takes_the_city_of_the_first_when_no_way_to_write_it_is_repeated(
    client: TestClient,
) -> None:
    WantedBuilder().of(sheet_in("GIJON", on=date(2030, 3, 1))).save()
    WantedBuilder().of(sheet_in("Gijón", on=date(2030, 2, 1))).save()

    read = client.get("/board/gijon")

    assert read.json()["city"] == "Gijón"


def test_a_city_with_a_slash_has_its_board(client: TestClient) -> None:
    saved = WantedBuilder().of(sheet_in("Alicante/Alacant")).save()

    read = client.get("/board/Alicante%2FAlacant")

    answer = read.json()
    assert answer["key"] == "alicante-alacant"
    assert [one["id"] for one in answer["wanted"]] == [saved.wanted.id]


def test_says_the_same_of_a_city_with_nothing_open_and_of_one_that_never_was(
    client: TestClient,
) -> None:
    WantedBuilder().of(sheet_in("Bilbao")).closed_at(
        datetime(2030, 1, 14, tzinfo=UTC)
    ).save()

    closed = client.get("/board/bilbao")
    unknown = client.get("/board/narnia")

    assert closed.status_code == unknown.status_code == 200
    assert closed.json() == {"key": "bilbao", "wanted": []}
    assert unknown.json() == {"key": "narnia", "wanted": []}


def test_leaves_out_the_wanted_of_a_sheet_without_city(client: TestClient) -> None:
    WantedBuilder().of(GigSheetBuilder()).save()

    read = client.get("/board/none")

    assert read.json() == {"key": "none", "wanted": []}


def test_tells_its_organizer_the_same_as_anyone(
    client: TestClient, outbox: Outbox
) -> None:
    WantedBuilder().of(sheet_in("Bilbao")).replied_by("a@example.test").save()
    before = client.get("/board/bilbao").json()
    sign_in(client, outbox, "organizer@example.test")

    read = client.get("/board/bilbao")

    assert read.json() == before


def test_is_not_found_without_a_letter_or_a_digit(client: TestClient) -> None:
    read = client.get("/board/---")

    assert read.status_code == 404
    assert read.json() == {"code": "city_not_found"}


def test_does_not_take_more_than_a_city_of_a_sheet_may_have(
    client: TestClient,
) -> None:
    longest = client.get(f"/board/{'a' * 200}")
    too_long = client.get(f"/board/{'a' * 201}")

    assert longest.status_code == 200
    assert too_long.status_code == 422
    assert too_long.json() == {"code": "validation_failed"}
