from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in

DEADLINE = datetime(2030, 1, 20, tzinfo=UTC)
REPLY = {
    "email": "replier@example.test",
    "piece": "Pantalla de bajo",
    "specs": "4x10, a 8 ohmios",
    "price": 40,
}


def public_sheet() -> GigSheetBuilder:
    return (
        GigSheetBuilder()
        .organized_by("organizer@example.test")
        .on(date(2030, 2, 1))
        .with_venue("Sala Sirena", "Bilbao")
        .with_contact("Celedonia Contacto")
    )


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


def test_tells_anyone_the_piece_its_specs_the_day_the_venue_and_the_city(
    client: TestClient,
) -> None:
    saved = (
        WantedBuilder()
        .of(public_sheet())
        .for_piece("Amplificador de bajo", "300 W, con altavoz de 4x10")
        .with_deadline(DEADLINE)
        .save()
    )

    read = client.get(f"/wanted/{saved.wanted.id}")

    assert read.status_code == 200
    answer = read.json()
    assert set(answer) == {
        "id",
        "piece",
        "specs",
        "gig_date",
        "venue",
        "city",
        "deadline",
        "actions",
    }
    assert answer["piece"] == "Amplificador de bajo"
    assert answer["specs"] == "300 W, con altavoz de 4x10"
    assert answer["gig_date"] == "2030-02-01"
    assert answer["venue"] == "Sala Sirena"
    assert answer["city"] == "Bilbao"
    assert answer["deadline"] == "2030-01-20T00:00:00Z"
    assert answer["actions"] == ["read_wanted", "reply"]


def test_leaves_out_what_was_not_written(client: TestClient) -> None:
    saved = WantedBuilder().for_piece("Combo").save()

    read = client.get(f"/wanted/{saved.wanted.id}")

    assert set(read.json()) == {"id", "piece", "gig_date", "deadline", "actions"}


def test_tells_anyone_the_same_with_replies_and_with_one_chosen(
    client: TestClient,
) -> None:
    alone = WantedBuilder().of(public_sheet()).save()
    replied = WantedBuilder().of(public_sheet()).replied_by("a@example.test").save()
    chosen = DealBuilder().of(WantedBuilder().of(public_sheet())).save()

    answers = [
        client.get(f"/wanted/{saved.wanted.id}").json()
        for saved in (alone, replied, chosen)
    ]

    without_id = [{k: v for k, v in one.items() if k != "id"} for one in answers]
    assert without_id[0] == without_id[1] == without_id[2]


def test_tells_whoever_replies_the_same_as_anyone(client: TestClient) -> None:
    saved = WantedBuilder().of(public_sheet()).save()
    before = client.get(f"/wanted/{saved.wanted.id}").json()

    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=REPLY)

    assert replied.status_code == 200
    assert replied.json() == before
    assert client.get(f"/wanted/{saved.wanted.id}").json() == before


def test_says_only_that_its_deal_was_closed(client: TestClient) -> None:
    deal = (
        DealBuilder().of(WantedBuilder().of(public_sheet())).accepted_by_both().save()
    )

    read = client.get(f"/wanted/{deal.wanted.id}")

    assert read.status_code == 403
    assert read.json() == {"code": "wanted_closed_by_deal"}


def test_says_only_that_its_deadline_passed(
    client: TestClient, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(public_sheet())
        .with_deadline(DEADLINE)
        .replied_by("a@example.test")
        .save()
    )

    clock.set(DEADLINE)
    read = client.get(f"/wanted/{saved.wanted.id}")

    assert read.status_code == 403
    assert read.json() == {"code": "wanted_expired"}


def test_says_only_that_its_organizer_closed_it_even_after_its_deadline(
    client: TestClient, clock: FixedClock
) -> None:
    saved = (
        WantedBuilder()
        .of(public_sheet())
        .with_deadline(DEADLINE)
        .closed_at(datetime(2030, 1, 14, tzinfo=UTC))
        .save()
    )

    clock.set(DEADLINE)
    read = client.get(f"/wanted/{saved.wanted.id}")

    assert read.status_code == 403
    assert read.json() == {"code": "wanted_closed_by_organizer"}


def test_a_reply_to_one_that_no_longer_admits_them_is_told_why(
    client: TestClient,
) -> None:
    saved = (
        WantedBuilder()
        .of(public_sheet())
        .closed_at(datetime(2030, 1, 14, tzinfo=UTC))
        .save()
    )

    replied = client.post(f"/wanted/{saved.wanted.id}/replies", json=REPLY)

    assert replied.status_code == 403
    assert replied.json() == {"code": "wanted_closed_by_organizer"}
    assert client.get(f"/wanted/{saved.wanted.id}").json() == replied.json()


def test_its_organizer_still_reads_it_once_closed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        WantedBuilder()
        .of(public_sheet())
        .closed_at(datetime(2030, 1, 14, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    read = client.get(f"/wanted/{saved.wanted.id}")

    assert read.status_code == 200
    assert read.json()["state"] == "closed"
