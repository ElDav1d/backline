"""PROTOTYPE (#563). The public list of wanted, searched by city and piece."""

from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder


def wanted_in(city: str, piece: str = "cabinet") -> WantedBuilder:
    return (
        WantedBuilder()
        .of(
            GigSheetBuilder()
            .organized_by("organizer@example.test")
            .on(date(2030, 2, 1))
            .with_venue("Venue A", city)
            .with_piece(piece)
        )
        .for_piece(piece)
        .with_deadline(datetime(2030, 1, 20, tzinfo=UTC))
    )


def test_lists_to_anyone_what_the_public_page_of_each_wanted_tells(
    client: TestClient,
) -> None:
    saved = wanted_in("Cádiz").save()

    listed = client.get("/prototype/wanted")

    assert listed.status_code == 200
    assert listed.json() == {
        "wanted": [
            {
                "id": saved.wanted.id,
                "piece": "cabinet",
                "gig_date": "2030-02-01",
                "venue": "Venue A",
                "city": "Cádiz",
                "deadline": "2030-01-20T00:00:00Z",
            }
        ]
    }


def test_finds_by_city_without_minding_accents_nor_capitals(
    client: TestClient,
) -> None:
    wanted_in("Cádiz").save()
    wanted_in("Bilbao").save()

    listed = client.get("/prototype/wanted", params={"city": "cadiz"})

    assert [wanted["city"] for wanted in listed.json()["wanted"]] == ["Cádiz"]


def test_finds_by_a_part_of_the_name_of_the_piece(client: TestClient) -> None:
    wanted_in("Bilbao", "cabinet").save()
    wanted_in("Bilbao", "drum_kit").save()

    listed = client.get("/prototype/wanted", params={"piece": "drum"})

    assert [wanted["piece"] for wanted in listed.json()["wanted"]] == ["drum_kit"]


def test_leaves_out_a_wanted_past_its_deadline(
    client: TestClient, clock: FixedClock
) -> None:
    wanted_in("Bilbao").save()
    clock.set(datetime(2030, 1, 20, tzinfo=UTC))

    listed = client.get("/prototype/wanted")

    assert listed.json() == {"wanted": []}


def test_leaves_out_a_wanted_with_a_reply_chosen(client: TestClient) -> None:
    DealBuilder().of(wanted_in("Bilbao")).save()

    listed = client.get("/prototype/wanted")

    assert listed.json() == {"wanted": []}


def test_leaves_out_a_wanted_its_organizer_closed(client: TestClient) -> None:
    wanted_in("Bilbao").closed_at(datetime(2030, 1, 1, tzinfo=UTC)).save()

    listed = client.get("/prototype/wanted")

    assert listed.json() == {"wanted": []}
