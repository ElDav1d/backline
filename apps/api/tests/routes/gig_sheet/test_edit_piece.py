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
