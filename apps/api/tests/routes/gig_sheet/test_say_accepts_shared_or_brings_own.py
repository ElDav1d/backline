from dataclasses import dataclass
from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from tests.builders import GigSheetBuilder, SavedGigSheet


def test_keeps_what_the_band_says_with_the_name_and_the_role_declared(
    client: TestClient,
) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("drum_kit").save()
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id

    said = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={
            "decision": "accepts_shared",
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )

    assert said.status_code == 200
    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == [
        {
            "band": band,
            "decision": "accepts_shared",
            "declared_by": "Drummer A",
            "declared_role": "drums",
            "declared_at": "2030-01-01T12:00:00Z",
        }
    ]


def test_counts_the_last_thing_the_band_says(
    client: TestClient, clock: FixedClock
) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("drum_kit").save()
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id
    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={
            "decision": "accepts_shared",
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )
    clock.set(datetime(2030, 1, 2, 9, 30, tzinfo=UTC))

    client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={
            "decision": "brings_own",
            "declared_by": "Guitarist A",
            "declared_role": "guitar",
        },
    )

    read = client.get(f"/gig-sheets/{link}")
    assert read.json()["pieces"][0]["decisions"] == [
        {
            "band": band,
            "decision": "brings_own",
            "declared_by": "Guitarist A",
            "declared_role": "guitar",
            "declared_at": "2030-01-02T09:30:00Z",
        }
    ]


@dataclass(frozen=True)
class _Said:
    status_code: int
    body: dict[str, str]

    def json(self) -> dict[str, str]:
        return self.body


def test_asks_who_says_it_and_in_which_role(client: TestClient) -> None:
    saved = GigSheetBuilder().with_band("Band A").with_piece("drum_kit").save()

    without_name = _say(client, saved, declared_by="   ", declared_role="drums")
    without_role = _say(client, saved, declared_by="Drummer A", declared_role="")

    assert without_name.status_code == 422
    assert without_role.status_code == 422
    assert without_role.json() == {"code": "validation_failed"}
    assert _decisions(client, saved) == []


def _say(
    client: TestClient, saved: SavedGigSheet, *, declared_by: str, declared_role: str
) -> _Said:
    link, piece, band = saved.gig_sheet.link, saved.pieces[0].id, saved.bands[0].id
    said = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={
            "decision": "accepts_shared",
            "declared_by": declared_by,
            "declared_role": declared_role,
        },
    )
    return _Said(said.status_code, said.json())


def _decisions(client: TestClient, saved: SavedGigSheet) -> list[dict[str, object]]:
    read = client.get(f"/gig-sheets/{saved.gig_sheet.link}")
    return read.json()["pieces"][0]["decisions"]  # type: ignore[no-any-return]  # the body is untyped JSON
