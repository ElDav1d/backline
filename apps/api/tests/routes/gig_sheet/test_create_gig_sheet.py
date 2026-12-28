from typing import Any

from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.session import sign_in

GIG: dict[str, Any] = {
    "gig_date": "2030-02-01",
    "venue": "Venue A",
    "city": "City A",
    "address": "Calle Mayor, 12",
    "contact_name": "Contact A",
    "contact_phone": "600000000",
    "soundcheck_time": "18:00",
    "gig_time": "21:30",
    "end_time": "23:00",
    "bands": ["Band A", "Band B"],
}


def test_creates_the_gig_sheet_of_whoever_is_signed_in(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    created = client.post("/gig-sheets", json=GIG)

    assert created.status_code == 201
    link = created.json()["link"]
    # 32 random bytes, written in 43 characters that go in an address as they
    # are.
    assert len(link) == 43
    read = client.get(f"/gig-sheets/{link}").json()
    assert read["gig_date"] == "2030-02-01"
    assert read["venue"] == "Venue A"
    assert read["city"] == "City A"
    assert read["address"] == "Calle Mayor, 12"
    assert read["contact_name"] == "Contact A"
    assert read["contact_phone"] == "600000000"
    assert read["soundcheck_time"] == "18:00:00"
    assert read["gig_time"] == "21:30:00"
    assert read["end_time"] == "23:00:00"
    assert [band["name"] for band in read["bands"]] == ["Band A", "Band B"]
    assert read["pieces"] == []


def test_the_organizer_may_change_what_they_created(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")
    link = client.post("/gig-sheets", json=GIG).json()["link"]

    edited = client.patch(f"/gig-sheets/{link}", json={"gig_date": "2030-03-15"})

    assert edited.status_code == 200
    assert edited.json()["actions"] == [
        "read_gig_sheet",
        "edit_gig_sheet",
        "edit_piece",
        "say_accepts_shared_or_brings_own",
        "copy_gig_sheet",
    ]
    assert client.get(f"/gig-sheets/{link}").json()["gig_date"] == "2030-03-15"


def test_whoever_opens_the_link_without_signing_in_reads_it_and_does_not_change_it(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")
    link = client.post("/gig-sheets", json=GIG).json()["link"]
    client.delete("/session")

    read = client.get(f"/gig-sheets/{link}")
    edited = client.patch(f"/gig-sheets/{link}", json={"gig_date": "2030-03-15"})

    assert read.status_code == 200
    assert read.json()["venue"] == "Venue A"
    assert "edit_gig_sheet" not in read.json()["actions"]
    assert edited.status_code == 403
    assert client.get(f"/gig-sheets/{link}").json()["gig_date"] == "2030-02-01"


def test_creates_it_with_only_what_is_required(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    created = client.post(
        "/gig-sheets",
        json={
            "gig_date": "2030-02-01",
            "venue": "Venue A",
            "city": "City A",
            "bands": ["Band A"],
        },
    )

    assert created.status_code == 201
    read = client.get(f"/gig-sheets/{created.json()['link']}").json()
    assert read["address"] is None
    assert read["contact_name"] is None
    assert read["contact_phone"] is None
    assert read["soundcheck_time"] is None
    assert read["gig_time"] is None
    assert read["end_time"] is None


def test_returns_401_when_whoever_creates_it_is_not_signed_in(
    client: TestClient,
) -> None:
    created = client.post("/gig-sheets", json=GIG)

    assert created.status_code == 401
    assert created.json() == {"code": "not_signed_in"}
    assert client.get("/session").status_code == 401


def test_returns_422_when_the_venue_is_missing(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    created = client.post("/gig-sheets", json={**GIG, "venue": "  "})

    assert created.status_code == 422
    assert created.json() == {"code": "validation_failed"}
    assert client.get("/session").status_code == 200


def test_returns_422_when_the_city_is_missing(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    without = {key: value for key, value in GIG.items() if key != "city"}
    for body in (without, {**GIG, "city": "  "}):
        created = client.post("/gig-sheets", json=body)

        assert created.status_code == 422
        assert created.json() == {"code": "validation_failed"}
    assert client.get("/session").status_code == 200


def test_returns_422_when_the_lineup_has_no_band(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    created = client.post("/gig-sheets", json={**GIG, "bands": []})

    assert created.status_code == 422
    assert created.json() == {"code": "validation_failed"}
    assert client.get("/session").status_code == 200


def test_returns_422_when_a_band_has_no_name(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    created = client.post("/gig-sheets", json={**GIG, "bands": ["Band A", " "]})

    assert created.status_code == 422
    assert created.json() == {"code": "validation_failed"}
    assert client.get("/session").status_code == 200


def test_returns_422_when_the_lineup_has_more_bands_than_a_gig_holds(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    created = client.post(
        "/gig-sheets", json={**GIG, "bands": [f"Band {n}" for n in range(21)]}
    )

    assert created.status_code == 422
    assert created.json() == {"code": "validation_failed"}
    assert client.get("/session").status_code == 200


def test_returns_422_when_the_phone_is_not_a_spanish_number(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    created = client.post("/gig-sheets", json={**GIG, "contact_phone": "hola"})

    assert created.status_code == 422
    assert created.json() == {"code": "phone_not_valid"}
    assert client.get("/gig-sheets").json() == {"upcoming": [], "past": []}
