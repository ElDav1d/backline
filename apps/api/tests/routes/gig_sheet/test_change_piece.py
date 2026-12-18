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


def test_a_change_with_the_same_limits_as_adding(client: TestClient) -> None:
    saved = GigSheetBuilder().with_piece("cabinet").save()
    link, piece = saved.gig_sheet.link, saved.pieces[0].id

    nameless = client.patch(f"/gig-sheets/{link}/pieces/{piece}", json={})
    long_specs = client.patch(
        f"/gig-sheets/{link}/pieces/{piece}",
        json={"name": "cabinet", "specs": "x" * 1001},
    )

    assert nameless.status_code == 422
    assert long_specs.status_code == 422
    assert nameless.json() == {"code": "validation_failed"}
    read = client.get(f"/gig-sheets/{link}")
    assert [(p["name"], p["specs"]) for p in read.json()["pieces"]] == [
        ("cabinet", None)
    ]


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
