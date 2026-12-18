from fastapi.testclient import TestClient

from tests.builders import GigSheetBuilder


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
