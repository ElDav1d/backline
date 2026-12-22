from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_changes_the_plan_b_to_a_band_of_the_lineup(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(
            GigSheetBuilder().organized_by("organizer@example.test").with_band("Band A")
        )
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    band = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["bands"][0]["id"]

    edited = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/plan-b",
        json={"provided_by": "band", "band": band},
    )

    assert edited.status_code == 200
    piece = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]
    assert piece["wanted"]["plan_b"] == {
        "provided_by": "band",
        "band": band,
        "played_with": None,
    }


def test_changes_the_plan_b_to_the_venue_and_then_to_what_it_is_played_with(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    link = saved.gig_sheet.link
    path = f"/gig-sheets/{link}/wanted/{saved.wanted.id}/plan-b"

    client.put(path, json={"provided_by": "venue"})
    venue = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["wanted"]["plan_b"]
    client.put(path, json={"played_with": "Con el combo de la sala"})
    other = client.get(f"/gig-sheets/{link}").json()["pieces"][0]["wanted"]["plan_b"]

    assert venue == {"provided_by": "venue", "band": None, "played_with": None}
    assert other == {
        "provided_by": None,
        "band": None,
        "played_with": "Con el combo de la sala",
    }


def test_changes_the_plan_b_with_replies(client: TestClient, outbox: Outbox) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    edited = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/plan-b",
        json={"provided_by": "venue"},
    )

    assert edited.status_code == 200
    piece = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]
    assert piece["wanted"]["plan_b"] == {
        "provided_by": "venue",
        "band": None,
        "played_with": None,
    }


def test_returns_422_when_the_plan_b_says_nothing_or_two_things(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    path = f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/plan-b"

    empty = client.put(path, json={})
    both = client.put(
        path, json={"provided_by": "venue", "played_with": "Con el combo"}
    )
    blank = client.put(path, json={"played_with": "   "})

    for answer in (empty, both, blank):
        assert answer.status_code == 422
        assert answer.json() == {"code": "validation_failed"}


def test_returns_404_when_the_band_is_not_of_the_lineup(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    edited = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/plan-b",
        json={"provided_by": "band", "band": 999999},
    )

    assert edited.status_code == 404
    assert edited.json() == {"code": "band_not_found"}
    piece = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]
    assert piece["wanted"]["plan_b"] is None


def test_returns_403_when_whoever_asks_does_not_organize(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .save()
    )
    sign_in(client, outbox, "other@example.test")

    edited = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/plan-b",
        json={"provided_by": "venue"},
    )

    assert edited.status_code == 403
    piece = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]
    assert piece["wanted"]["plan_b"] is None


def test_returns_403_when_the_wanted_is_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .closed_at(datetime(2030, 1, 10, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    edited = client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/plan-b",
        json={"provided_by": "venue"},
    )

    assert edited.status_code == 403
    assert edited.json() == {"code": "not_allowed"}
    piece = client.get(f"/gig-sheets/{saved.gig_sheet.link}").json()["pieces"][0]
    assert piece["wanted"]["plan_b"] is None
