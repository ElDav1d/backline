from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder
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


def test_copies_the_city_of_the_gig_sheet(client: TestClient, outbox: Outbox) -> None:
    sign_in(client, outbox, "organizer@example.test")
    link = client.post(
        "/gig-sheets",
        json={
            "gig_date": "2030-02-01",
            "venue": "Venue A",
            "city": "City A",
            "bands": ["Band A"],
        },
    ).json()["link"]

    copied = client.post(f"/gig-sheets/{link}/copies", json={"gig_date": "2030-04-02"})

    assert copied.status_code == 201
    read = client.get(f"/gig-sheets/{copied.json()['link']}").json()
    assert read["city"] == "City A"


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
