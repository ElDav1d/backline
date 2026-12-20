from fastapi.testclient import TestClient

from tests.builders import GigSheetBuilder


def test_changes_the_name_and_the_specs_of_a_piece(client: TestClient) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    changed = client.patch(
        f"/gig-sheets/{link}/pieces/{piece}",
        json={"name": "amp_head", "specs": "4x10, 8 ohm"},
    )

    assert changed.status_code == 200
    read = client.get(f"/gig-sheets/{link}")
    assert [(p["name"], p["specs"]) for p in read.json()["pieces"]] == [
        ("amp_head", "4x10, 8 ohm")
    ]


def test_a_change_without_specs_leaves_the_piece_without_them(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    client.patch(
        f"/gig-sheets/{link}/pieces/{piece}", json={"name": "cabinet", "specs": "4x10"}
    )

    client.patch(f"/gig-sheets/{link}/pieces/{piece}", json={"name": "cabinet"})

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["specs"] is None


def test_a_change_keeps_who_provides_the_piece(client: TestClient) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )

    client.patch(f"/gig-sheets/{link}/pieces/{piece}", json={"name": "combo"})

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["provided_by"] == "venue"


def test_rejects_a_change_without_a_name_and_changes_nothing(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    changed = client.patch(f"/gig-sheets/{link}/pieces/{piece}", json={})

    assert changed.status_code == 422
    assert changed.json() == {"code": "validation_failed"}
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["name"] == "cabinet"


def test_rejects_a_change_with_an_empty_name_and_changes_nothing(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    changed = client.patch(f"/gig-sheets/{link}/pieces/{piece}", json={"name": "x"[:0]})

    assert changed.status_code == 422
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["name"] == "cabinet"


def test_rejects_a_change_with_a_name_of_201_characters_and_changes_nothing(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    changed = client.patch(
        f"/gig-sheets/{link}/pieces/{piece}", json={"name": "x" * 201}
    )

    assert changed.status_code == 422
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["name"] == "cabinet"


def test_accepts_a_name_of_200_characters(client: TestClient) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    changed = client.patch(
        f"/gig-sheets/{link}/pieces/{piece}", json={"name": "x" * 200}
    )

    assert changed.status_code == 200
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["name"] == "x" * 200


def test_rejects_a_change_with_specs_of_1001_characters_and_changes_nothing(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    changed = client.patch(
        f"/gig-sheets/{link}/pieces/{piece}",
        json={"name": "cabinet", "specs": "x" * 1001},
    )

    assert changed.status_code == 422
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["specs"] is None


def test_accepts_specs_of_1000_characters(client: TestClient) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    changed = client.patch(
        f"/gig-sheets/{link}/pieces/{piece}",
        json={"name": "cabinet", "specs": "x" * 1000},
    )

    assert changed.status_code == 200
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["specs"] == "x" * 1000


def test_returns_404_for_a_piece_the_sheet_does_not_have(client: TestClient) -> None:
    other = GigSheetBuilder().with_piece("cabinet").save()
    saved = GigSheetBuilder().save()

    changed = client.patch(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces/{other.pieces[0].id}",
        json={"name": "combo"},
    )

    assert changed.status_code == 404
    assert changed.json() == {"code": "piece_not_found"}
    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    assert read.json()["pieces"] == []


def _decide(
    client: TestClient, link: str, piece: int, band: int, decision: str
) -> None:
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={
            "decision": decision,
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )


def test_changing_the_name_clears_what_the_bands_said(client: TestClient) -> None:
    saved = (
        GigSheetBuilder()
        .with_band("Band A")
        .with_band("Band B")
        .with_piece("cabinet")
        .save()
    )
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    _decide(client, link, piece, saved.bands[0].id, "accepts_shared")
    _decide(client, link, piece, saved.bands[1].id, "brings_own")

    client.patch(f"/gig-sheets/{link}/pieces/{piece}", json={"name": "combo"})

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == []


def test_changing_the_specs_clears_what_the_bands_said(client: TestClient) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    _decide(client, link, piece, saved.bands[0].id, "accepts_shared")

    client.patch(
        f"/gig-sheets/{link}/pieces/{piece}",
        json={"name": "cabinet", "specs": "4x10"},
    )

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == []


def test_changing_who_provides_the_piece_clears_what_the_bands_said(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )
    _decide(client, link, piece, saved.bands[0].id, "accepts_shared")

    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider",
        json={"provided_by": "band", "band": saved.bands[0].id},
    )

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == []


def test_saving_the_piece_without_changing_anything_keeps_what_the_bands_said(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id
    client.patch(
        f"/gig-sheets/{link}/pieces/{piece}", json={"name": "cabinet", "specs": "4x10"}
    )
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )
    _decide(client, link, piece, saved.bands[0].id, "accepts_shared")

    client.patch(
        f"/gig-sheets/{link}/pieces/{piece}", json={"name": "cabinet", "specs": "4x10"}
    )
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/provider", json={"provided_by": "venue"}
    )

    read = client.get(f"/gig-sheets/{link}")
    assert [d["decision"] for d in read.json()["pieces"][0]["decisions"]] == [
        "accepts_shared"
    ]


def test_after_the_change_a_band_says_it_again_as_with_a_new_piece(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("cabinet").save()
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id
    _decide(client, link, piece, band, "accepts_shared")
    client.patch(f"/gig-sheets/{link}/pieces/{piece}", json={"name": "combo"})

    _decide(client, link, piece, band, "brings_own")

    read = client.get(f"/gig-sheets/{link}")
    assert [d["decision"] for d in read.json()["pieces"][0]["decisions"]] == [
        "brings_own"
    ]
