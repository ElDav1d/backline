from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_returns_what_its_organizer_may_do_with_it(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    read = client.get(f"/wanted/{saved.wanted.id}")

    assert read.json()["actions"] == [
        "read_wanted",
        "edit_wanted_deadline",
        "close_wanted",
        "reply",
        "read_replies",
        "choose_reply",
    ]


def test_is_expired_once_its_deadline_has_passed(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().organized_by("organizer@example.test"))
        .with_deadline(datetime(2030, 1, 10, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    clock.set(datetime(2030, 1, 10, tzinfo=UTC))
    read = client.get(f"/wanted/{saved.wanted.id}")

    assert read.json()["state"] == "expired"
