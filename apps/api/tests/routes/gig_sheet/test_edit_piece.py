from fastapi.testclient import TestClient

from tests.builders import GigSheetBuilder


def test_adds_a_piece_that_nobody_provides_yet(client: TestClient) -> None:
    saved = GigSheetBuilder().save()

    added = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces", json={"name": "amp_head"}
    )

    assert added.status_code == 200
    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    assert [
        (piece["name"], piece["provided_by"]) for piece in read.json()["pieces"]
    ] == [("amp_head", None)]


def test_adds_a_piece_with_its_specs(client: TestClient) -> None:
    saved = GigSheetBuilder().save()

    client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces",
        json={"name": "amp_head", "specs": "  Orange Rockerverb, valve  "},
    )

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    assert [piece["specs"] for piece in read.json()["pieces"]] == [
        "Orange Rockerverb, valve"
    ]


def test_a_piece_without_specs_returns_none(client: TestClient) -> None:
    saved = GigSheetBuilder().save()

    client.post(f"/gig-sheets/{saved.gig_sheet.link}/pieces", json={"name": "amp_head"})

    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    assert [piece["specs"] for piece in read.json()["pieces"]] == [None]


def test_refuses_specs_longer_than_a_thousand_characters(client: TestClient) -> None:
    saved = GigSheetBuilder().save()

    refused = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces",
        json={"name": "amp_head", "specs": "x" * 1001},
    )

    assert refused.status_code == 422
    assert refused.json() == {"code": "validation_failed"}
    assert client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"] == []


def test_keeps_specs_of_exactly_a_thousand_characters(client: TestClient) -> None:
    saved = GigSheetBuilder().save()
    specs = "x" * 1000

    added = client.post(
        f"/gig-sheets/{saved.gig_sheet.link}/pieces",
        json={"name": "amp_head", "specs": specs},
    )

    assert added.status_code == 200
    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    assert [piece["specs"] for piece in read.json()["pieces"]] == [specs]


def test_says_where_the_added_piece_is(client: TestClient) -> None:
    saved = GigSheetBuilder().save()
    link = saved.gig_sheet.link
    client.post(f"/gig-sheets/{link}/pieces", json={"name": "cabinet"})

    added = client.post(f"/gig-sheets/{link}/pieces", json={"name": "amp_head"})

    read = client.get(f"/gig-sheets/{link}")
    named = {
        f"/gig-sheets/{link}/pieces/{piece['id']}": piece["name"]
        for piece in read.json()["pieces"]
    }
    assert named[added.headers["Location"]] == "amp_head"
