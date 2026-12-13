from fastapi.testclient import TestClient

from tests.builders import GigSheetBuilder


def test_keeps_what_the_band_says_with_the_name_declared(client: TestClient) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("drum_kit").save()
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id

    said = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={"decision": "accepts_shared", "declared_by": "Drummer A"},
    )

    assert said.status_code == 200
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == [
        {"band": band, "decision": "accepts_shared", "declared_by": "Drummer A"}
    ]


def test_counts_the_last_thing_the_band_says(client: TestClient) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("drum_kit").save()
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={"decision": "accepts_shared", "declared_by": "Drummer A"},
    )

    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={"decision": "brings_own", "declared_by": "Guitarist A"},
    )

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == [
        {"band": band, "decision": "brings_own", "declared_by": "Guitarist A"}
    ]
