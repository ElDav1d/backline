import os
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.wanted import PlanB
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder

SECRET = "deadline-notice-secret-of-the-tests"
HEADER = "x-deadline-notice-secret"
PAST = datetime(2029, 12, 31, tzinfo=UTC)


@contextmanager
def the_secret_is(value: str | None) -> Iterator[None]:
    """The deployment's variable, as the tests set it: the conftest has no
    fixture for it, and a test may not patch the environment."""
    before = os.environ.get("DEADLINE_NOTICE_SECRET")
    if value is None:
        os.environ.pop("DEADLINE_NOTICE_SECRET", None)
    else:
        os.environ["DEADLINE_NOTICE_SECRET"] = value
    try:
        yield
    finally:
        if before is None:
            os.environ.pop("DEADLINE_NOTICE_SECRET", None)
        else:
            os.environ["DEADLINE_NOTICE_SECRET"] = before


def notify(client: TestClient) -> int:
    with the_secret_is(SECRET):
        answered = client.post("/deadline-notices", headers={HEADER: SECRET})
    assert answered.status_code == 200
    noticed: int = answered.json()["noticed"]
    return noticed


def test_tells_whoever_organizes_that_the_deadline_passed_with_no_deal(
    client: TestClient, outbox: Outbox
) -> None:
    WantedBuilder().of(
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_venue("Venue A", "City A")
    ).with_deadline(PAST).save()

    with the_secret_is(SECRET):
        answered = client.post("/deadline-notices", headers={HEADER: SECRET})
    assert answered.json() == {"noticed": 1}

    [sent] = outbox.sent_to("organizer@example.test")
    assert sent.subject == (
        "bookliner - Sin trato, entra el plan B · combo, Venue A, viernes 1"
    )
    assert sent.body.startswith(
        "Tu «se busca» de combo para el viernes 1 de febrero en Venue A, City A, "
        "ha llegado a su fecha límite sin trato. Ya no admite respuestas.\n\n"
        "Entra el plan B. La hoja y las listas de carga ya lo dicen; avisa a "
        "las bandas del cartel.\n\n"
        "La hoja del concierto:\nhttp://localhost:3000/hojas/"
    )


def test_says_what_the_plan_b_is(client: TestClient, outbox: Outbox) -> None:
    WantedBuilder().of(GigSheetBuilder().with_band("Band A")).with_deadline(
        PAST
    ).with_plan_b(PlanB(band_id=1)).save()
    WantedBuilder().with_deadline(PAST).with_plan_b(PlanB(venue=True)).save()
    WantedBuilder().with_deadline(PAST).with_plan_b(
        PlanB(played_with="el combo de la sala")
    ).save()

    assert notify(client) == 3

    bodies = [sent.body for sent in outbox.sent_to("organizer@example.test")]
    assert [body.split("\n\n")[1].split(" La hoja")[0] for body in bodies] == [
        "Entra el plan B: la pone Band A.",
        "Entra el plan B: la pone la sala.",
        "Entra el plan B: se toca con el combo de la sala.",
    ]


def test_tells_them_also_when_somebody_replied(
    client: TestClient, outbox: Outbox
) -> None:
    WantedBuilder().replied_by("first@example.test").with_deadline(PAST).save()

    assert notify(client) == 1

    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_tells_them_once_however_many_times_it_is_called(
    client: TestClient, outbox: Outbox
) -> None:
    WantedBuilder().with_deadline(PAST).save()

    assert notify(client) == 1
    assert notify(client) == 0

    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_tells_of_each_wanted_that_expired(client: TestClient, outbox: Outbox) -> None:
    WantedBuilder().with_deadline(PAST).save()
    WantedBuilder().with_deadline(PAST).save()

    assert notify(client) == 2

    assert len(outbox.sent_to("organizer@example.test")) == 2


def test_tells_nothing_of_a_wanted_that_still_admits_replies(
    client: TestClient, clock: FixedClock, outbox: Outbox
) -> None:
    WantedBuilder().with_deadline(datetime(2030, 1, 2, tzinfo=UTC)).save()

    assert notify(client) == 0

    clock.advance(days=1, hours=12)
    assert notify(client) == 1
    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_tells_nothing_of_a_closed_wanted(client: TestClient, outbox: Outbox) -> None:
    WantedBuilder().with_deadline(PAST).closed_at(PAST).save()

    assert notify(client) == 0

    assert outbox.sent_to("organizer@example.test") == []


def test_tells_nothing_of_a_wanted_with_a_closed_deal(
    client: TestClient, outbox: Outbox
) -> None:
    DealBuilder().of(WantedBuilder().with_deadline(PAST)).accepted_by_both().save()

    assert notify(client) == 0

    assert outbox.sent_to("organizer@example.test") == []


def test_tells_of_a_wanted_whose_chosen_reply_did_not_close_the_deal(
    client: TestClient, outbox: Outbox
) -> None:
    DealBuilder().of(WantedBuilder().with_deadline(PAST)).save()

    assert notify(client) == 1

    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_marks_nothing_and_tells_again_when_the_email_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    WantedBuilder().with_deadline(PAST).save()
    outbox.stop_answering()

    assert notify(client) == 0

    assert outbox.sent_to("organizer@example.test") == []
    outbox.start_answering()
    assert notify(client) == 1
    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_answers_401_and_sends_nothing_without_the_right_secret(
    client: TestClient, outbox: Outbox
) -> None:
    WantedBuilder().with_deadline(PAST).save()

    with the_secret_is(SECRET):
        without = client.post("/deadline-notices")
        wrong = client.post("/deadline-notices", headers={HEADER: "another-secret"})
    with the_secret_is(None):
        unset = client.post("/deadline-notices", headers={HEADER: ""})
    with the_secret_is(""):
        empty = client.post("/deadline-notices", headers={HEADER: ""})

    assert [r.status_code for r in (without, wrong, unset, empty)] == [401] * 4
    assert without.json() == {"code": "unauthorized"}
    assert outbox.sent_to("organizer@example.test") == []
    assert notify(client) == 1
