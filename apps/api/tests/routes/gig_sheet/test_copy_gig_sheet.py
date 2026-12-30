from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_copies_the_bands_and_who_provides_each_piece_to_another_date(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_band("Band A")
        .with_piece("drum_kit")
        .save()
    )
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider",
        json={"provided_by": "band", "band": band},
    )

    copied = client.post(f"/gig-sheets/{link}/copies", json={"gig_date": "2030-04-02"})

    assert copied.status_code == 201
    read = client.get(f"/gig-sheets/{copied.json()['link']}").json()
    assert read["gig_date"] == "2030-04-02"
    assert [band["name"] for band in read["bands"]] == ["Band A"]
    assert [
        (piece["name"], piece["provided_by"], piece["band"]) for piece in read["pieces"]
    ] == [("drum_kit", "band", read["bands"][0]["id"])]


def test_copies_it_with_what_is_written_of_the_new_night(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_venue("Venue A", "City A")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    copied = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/copies",
        json={
            "gig_date": "2030-04-02",
            "venue": "Venue B",
            "city": "City B",
            "address": "Calle Mayor, 12",
            "contact_name": "Contact B",
            "contact_phone": "600000000",
            "soundcheck_time": "17:00",
            "gig_time": "21:30",
            "end_time": "23:00",
        },
    )

    assert copied.status_code == 201
    read = client.get(f"/gig-sheets/{copied.json()['link']}").json()
    assert read["gig_date"] == "2030-04-02"
    assert read["venue"] == "Venue B"
    assert read["city"] == "City B"
    assert read["address"] == "Calle Mayor, 12"
    assert read["contact_name"] == "Contact B"
    assert read["contact_phone"] == "600000000"
    assert read["soundcheck_time"] == "17:00:00"
    assert read["gig_time"] == "21:30:00"
    assert read["end_time"] == "23:00:00"


def test_leaves_empty_what_is_not_written_of_the_new_night(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")
    link = client.post(
        "/gig-sheets",
        json={
            "gig_date": "2030-02-01",
            "venue": "Venue A",
            "city": "City A",
            "address": "Calle Mayor, 12",
            "contact_name": "Contact A",
            "contact_phone": "600000000",
            "soundcheck_time": "17:00",
            "gig_time": "21:30",
            "end_time": "23:00",
            "bands": ["Band A"],
        },
    ).json()["link"]

    copied = client.post(f"/gig-sheets/{link}/copies", json={"gig_date": "2030-04-02"})

    assert copied.status_code == 201
    read = client.get(f"/gig-sheets/{copied.json()['link']}").json()
    assert read["venue"] is None
    assert read["city"] is None
    assert read["address"] is None
    assert read["contact_name"] is None
    assert read["contact_phone"] is None
    assert read["soundcheck_time"] is None
    assert read["gig_time"] is None
    assert read["end_time"] is None


def test_leaves_a_piece_the_venue_provided_without_anybody_who_provides_it(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_piece("drum_kit")
        .save()
    )
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )

    copied = client.post(f"/gig-sheets/{link}/copies", json={"gig_date": "2030-04-02"})

    read = client.get(f"/gig-sheets/{copied.json()['link']}").json()
    assert [
        (piece["name"], piece["provided_by"], piece["band"]) for piece in read["pieces"]
    ] == [("drum_kit", None, None)]


def test_does_not_copy_the_wanted_nor_the_deal_of_a_piece(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder()
            .of(GigSheetBuilder().organized_by("organizer@example.test"))
            .for_piece("combo")
        )
        .accepted_by_both()
        .save()
    )
    link = saved.gig_sheet.link
    sign_in(client, outbox, "organizer@example.test")

    copied = client.post(f"/gig-sheets/{link}/copies", json={"gig_date": "2030-04-02"})

    [original] = client.get(f"/gig-sheets/{link}").json()["pieces"]
    [piece] = client.get(f"/gig-sheets/{copied.json()['link']}").json()["pieces"]
    assert original["wanted"]["deal_closed"] is True
    assert piece["name"] == "combo"
    assert piece["wanted"] is None
    assert piece["provided_by"] is None


def test_does_not_copy_what_each_band_said_of_a_piece(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_band("Band A")
        .with_piece("combo")
        .save()
    )
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={
            "decision": "accepts_shared",
            "declared_by": "Declarer A",
            "declared_role": "Role A",
        },
    )

    copied = client.post(f"/gig-sheets/{link}/copies", json={"gig_date": "2030-04-02"})

    [original] = client.get(f"/gig-sheets/{link}").json()["pieces"]
    [copy] = client.get(f"/gig-sheets/{copied.json()['link']}").json()["pieces"]
    assert len(original["decisions"]) == 1
    assert copy["decisions"] == []


def test_returns_403_when_whoever_copies_it_has_only_the_link(
    client: TestClient, outbox: Outbox
) -> None:
    saved = GigSheetBuilder().organized_by("organizer@example.test").save()

    copied = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/copies",
        json={"gig_date": "2030-04-02", "venue": "Venue B", "city": "City B"},
    )

    assert copied.status_code == 403
    assert copied.json() == {"code": "not_allowed"}
    sign_in(client, outbox, "organizer@example.test")
    assert len(client.get("/gig-sheets").json()["upcoming"]) == 1


def test_returns_422_when_the_phone_is_not_a_spanish_number(
    client: TestClient, outbox: Outbox
) -> None:
    saved = GigSheetBuilder().organized_by("organizer@example.test").save()
    sign_in(client, outbox, "organizer@example.test")

    copied = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/copies",
        json={"gig_date": "2030-04-02", "contact_phone": "hola"},
    )

    assert copied.status_code == 422
    assert copied.json() == {"code": "phone_not_valid"}
    assert len(client.get("/gig-sheets").json()["upcoming"]) == 1


def test_gives_the_copy_its_own_link_that_cannot_be_guessed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = GigSheetBuilder().organized_by("organizer@example.test").save()
    sign_in(client, outbox, "organizer@example.test")

    copied = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/copies", json={"gig_date": "2030-04-02"}
    )

    link = copied.json()["link"]
    assert link != saved.gig_sheet.link
    # 32 random bytes, written in 43 characters that go in an address as they
    # are.
    assert len(link) == 43
    assert client.get(f"/gig-sheets/{link}").status_code == 200


def test_copies_the_specs_of_each_piece(client: TestClient, outbox: Outbox) -> None:
    saved = GigSheetBuilder().organized_by("organizer@example.test").save()
    link = saved.gig_sheet.link
    sign_in(client, outbox, "organizer@example.test")
    client.post(
        f"/gig-sheets/{link}/pieces",
        json={"name": "amp_head", "specs": "Orange Rockerverb, valve"},
    )
    client.post(f"/gig-sheets/{link}/pieces", json={"name": "drum_kit"})

    copied = client.post(f"/gig-sheets/{link}/copies", json={"gig_date": "2030-04-02"})

    read = client.get(f"/gig-sheets/{copied.json()['link']}").json()
    assert [(piece["name"], piece["specs"]) for piece in read["pieces"]] == [
        ("amp_head", "Orange Rockerverb, valve"),
        ("drum_kit", None),
    ]
