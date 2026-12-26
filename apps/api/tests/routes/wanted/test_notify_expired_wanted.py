from datetime import UTC, date, datetime

import pytest
from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.domain.fact import Fact, FactKind
from app.domain.wanted import PlanB
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    WantedBuilder,
    recorded_facts,
    wanted_still_to_notice,
)
from tests.deal_link import open_deal_link
from tests.session import sign_in

HEADER = "x-deadline-notice-secret"
PAST = datetime(2029, 12, 31, tzinfo=UTC)


def notify(client: TestClient, secret: str) -> int:
    answered = client.post("/deadline-notices", headers={HEADER: secret})
    assert answered.status_code == 200
    noticed: int = answered.json()["noticed"]
    return noticed


def test_tells_whoever_organizes_that_the_deadline_passed_with_no_deal(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().of(
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .with_venue("Venue A", "City A")
    ).with_deadline(PAST).save()

    answered = client.post(
        "/deadline-notices", headers={HEADER: deadline_notice_secret}
    )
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


def test_says_what_the_plan_b_is(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().of(GigSheetBuilder().with_band("Band A")).with_deadline(
        PAST
    ).with_plan_b(PlanB(band_id=1)).save()
    WantedBuilder().with_deadline(PAST).with_plan_b(PlanB(venue=True)).save()
    WantedBuilder().with_deadline(PAST).with_plan_b(
        PlanB(played_with="el combo de la sala")
    ).save()

    assert notify(client, deadline_notice_secret) == 3

    bodies = [sent.body for sent in outbox.sent_to("organizer@example.test")]
    assert [body.split("\n\n")[1].split(" La hoja")[0] for body in bodies] == [
        "Entra el plan B: Band A pone la pieza.",
        "Entra el plan B: la sala pone la pieza.",
        "Entra el plan B: se toca con el combo de la sala.",
    ]


def test_tells_them_also_when_somebody_replied(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().replied_by("first@example.test").with_deadline(PAST).save()

    assert notify(client, deadline_notice_secret) == 1

    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_tells_them_once_however_many_times_it_is_called(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().with_deadline(PAST).save()

    assert notify(client, deadline_notice_secret) == 1
    assert notify(client, deadline_notice_secret) == 0

    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_tells_of_each_wanted_that_expired(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().with_deadline(PAST).save()
    WantedBuilder().with_deadline(PAST).save()

    assert notify(client, deadline_notice_secret) == 2

    assert len(outbox.sent_to("organizer@example.test")) == 2


def test_tells_nothing_of_a_wanted_that_still_admits_replies(
    client: TestClient,
    clock: FixedClock,
    outbox: Outbox,
    deadline_notice_secret: str,
) -> None:
    WantedBuilder().with_deadline(datetime(2030, 1, 2, tzinfo=UTC)).save()

    assert notify(client, deadline_notice_secret) == 0

    clock.advance(days=1, hours=12)
    assert notify(client, deadline_notice_secret) == 1
    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_tells_nothing_of_a_closed_wanted(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().with_deadline(PAST).closed_at(PAST).save()

    assert notify(client, deadline_notice_secret) == 0

    assert outbox.sent_to("organizer@example.test") == []


def test_tells_nothing_of_a_wanted_with_a_closed_deal(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    DealBuilder().of(WantedBuilder().with_deadline(PAST)).accepted_by_both().save()

    assert notify(client, deadline_notice_secret) == 0

    assert outbox.sent_to("organizer@example.test") == []


def test_does_not_read_again_a_wanted_with_a_closed_deal(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    DealBuilder().of(WantedBuilder().with_deadline(PAST)).accepted_by_both().save()

    assert notify(client, deadline_notice_secret) == 0

    assert wanted_still_to_notice(datetime(2031, 1, 1, tzinfo=UTC)) == []
    assert outbox.sent_to("organizer@example.test") == []


def test_tells_of_a_wanted_whose_chosen_reply_did_not_close_the_deal(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    DealBuilder().of(WantedBuilder().with_deadline(PAST)).save()

    assert notify(client, deadline_notice_secret) == 1

    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_marks_nothing_and_tells_again_when_the_email_is_not_sent(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().with_deadline(PAST).save()
    outbox.stop_answering()

    assert notify(client, deadline_notice_secret) == 0

    assert outbox.sent_to("organizer@example.test") == []
    outbox.start_answering()
    assert notify(client, deadline_notice_secret) == 1
    assert len(outbox.sent_to("organizer@example.test")) == 1


def test_answers_401_and_sends_nothing_without_the_right_secret(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    WantedBuilder().with_deadline(PAST).save()

    without = client.post("/deadline-notices")
    wrong = client.post("/deadline-notices", headers={HEADER: "another-secret"})

    assert [r.status_code for r in (without, wrong)] == [401] * 2
    assert without.json() == {"code": "unauthorized"}
    assert outbox.sent_to("organizer@example.test") == []
    assert notify(client, deadline_notice_secret) == 1


def test_answers_401_and_sends_nothing_when_the_deployment_has_no_secret(
    client: TestClient, outbox: Outbox
) -> None:
    WantedBuilder().with_deadline(PAST).save()

    unset = client.post("/deadline-notices", headers={HEADER: ""})

    assert unset.status_code == 401
    assert outbox.sent_to("organizer@example.test") == []


def test_answers_401_and_sends_nothing_when_the_deployment_secret_is_empty(
    client: TestClient, outbox: Outbox, empty_deadline_notice_secret: None
) -> None:
    WantedBuilder().with_deadline(PAST).save()

    empty = client.post("/deadline-notices", headers={HEADER: ""})

    assert empty.status_code == 401
    assert outbox.sent_to("organizer@example.test") == []


def ask_for_codes(client: TestClient, *, times: int) -> None:
    """Asks for codes from the one origin of the tests, each for its own address."""
    for n in range(times):
        client.post("/sign-in", json={"email": f"organizer{n}@example.test"})


def test_stops_counting_the_origin_of_a_code_asked_for_more_than_a_day_before(
    client: TestClient,
    clock: FixedClock,
    outbox: Outbox,
    deadline_notice_secret: str,
) -> None:
    ask_for_codes(client, times=20)
    clock.advance(days=1, minutes=1)
    notify(client, deadline_notice_secret)
    # Only the count of the last hour reads the origin: the clock goes back into
    # that hour to see that it is gone.
    clock.advance(days=-1, minutes=-1)

    asked = client.post("/sign-in", json={"email": "supplier@example.test"})

    assert asked.status_code == 204
    assert len(outbox.sent_to("supplier@example.test")) == 1


def test_keeps_counting_the_origin_of_a_code_asked_for_within_the_day(
    client: TestClient,
    clock: FixedClock,
    outbox: Outbox,
    deadline_notice_secret: str,
) -> None:
    ask_for_codes(client, times=20)
    clock.advance(days=1)
    notify(client, deadline_notice_secret)
    clock.advance(days=-1)

    asked = client.post("/sign-in", json={"email": "supplier@example.test"})

    assert asked.status_code == 429
    assert outbox.sent_to("supplier@example.test") == []


def test_keeps_the_cap_per_origin_within_its_hour(
    client: TestClient,
    clock: FixedClock,
    outbox: Outbox,
    deadline_notice_secret: str,
) -> None:
    ask_for_codes(client, times=20)
    clock.advance(minutes=59)
    notify(client, deadline_notice_secret)

    asked = client.post("/sign-in", json={"email": "supplier@example.test"})

    assert asked.status_code == 429
    assert outbox.sent_to("supplier@example.test") == []


def test_keeps_the_link_of_the_chosen_email_working_after_forgetting_origins(
    client: TestClient,
    clock: FixedClock,
    outbox: Outbox,
    deadline_notice_secret: str,
) -> None:
    saved = (
        WantedBuilder()
        .of(GigSheetBuilder().with_contact("Ana"))
        .replied_by("replier@example.test")
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/gig-sheets/{saved.gig_sheet.link}/wanted/{saved.wanted.id}/choice",
        json={"reply": saved.replies[0].id},
    )
    client.delete("/session")
    clock.advance(days=2)
    notify(client, deadline_notice_secret)

    opened = open_deal_link(client, outbox, "replier@example.test")

    assert opened.status_code == 200
    assert client.get("/session").json()["email"] == "replier@example.test"


def test_forgets_origins_even_when_a_notice_fails_unexpectedly(
    client: TestClient,
    clock: FixedClock,
    outbox: Outbox,
    deadline_notice_secret: str,
) -> None:
    # A plan B of a band that the gig sheet does not have breaks the notice.
    WantedBuilder().with_deadline(PAST).with_plan_b(PlanB(band_id=99)).save()
    ask_for_codes(client, times=20)
    clock.advance(days=1, minutes=1)
    with pytest.raises(KeyError):
        notify(client, deadline_notice_secret)
    clock.advance(days=-1, minutes=-1)

    asked = client.post("/sign-in", json={"email": "supplier@example.test"})

    assert asked.status_code == 204
    assert len(outbox.sent_to("supplier@example.test")) == 1


def test_records_once_the_deal_that_nobody_reconfirmed_in_time(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    saved = (
        DealBuilder()
        .of(WantedBuilder().of(GigSheetBuilder().on(date(2030, 2, 1))))
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2029, 12, 30, 23, tzinfo=UTC))
        .save()
    )

    notify(client, deadline_notice_secret)
    notify(client, deadline_notice_secret)

    sign_in(client, outbox, "supplier@example.test")
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert (read["state"], read["cancelled_at"]) == ("cancelled", None)
    assert recorded_facts() == [
        Fact(
            FactKind.DEAL_CANCELLED,
            datetime(2029, 12, 30, 23, tzinfo=UTC),
            saved.wanted.id,
            reply_id=saved.deal.reply_id,
            deal_id=saved.deal.id,
            days_before_gig=32,
        )
    ]


def test_counts_no_days_when_the_last_day_to_reconfirm_was_the_gig(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    saved = (
        DealBuilder()
        .of(WantedBuilder().of(GigSheetBuilder().on(date(2029, 12, 31))))
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        # The end of 31 December at the venue.
        .to_reconfirm_by(datetime(2029, 12, 31, 23, tzinfo=UTC))
        .save()
    )

    notify(client, deadline_notice_secret)

    sign_in(client, outbox, "supplier@example.test")
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "cancelled"
    [fact] = recorded_facts()
    assert fact.days_before_gig == 0


def test_records_nothing_of_a_deal_reconfirmed_or_still_in_time(
    client: TestClient, outbox: Outbox, deadline_notice_secret: str
) -> None:
    reconfirmed = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2029, 12, 30, tzinfo=UTC))
        .reconfirmed_at(datetime(2029, 12, 29, tzinfo=UTC))
        .save()
    )
    DealBuilder().with_supplier(
        "other@example.test"
    ).accepted_by_both().to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC)).save()

    notify(client, deadline_notice_secret)

    sign_in(client, outbox, "supplier@example.test")
    read = client.get(f"/deals/{reconfirmed.deal.id}").json()
    assert read["state"] == "reconfirmed"
    assert recorded_facts() == []
