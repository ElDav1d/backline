from datetime import UTC, date, datetime

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, SavedDeal, WantedBuilder
from tests.session import sign_in

TIMES = {
    "delivery_time": "17:00",
    "pickup_time": "00:30",
    "reconfirm_until": "2030-01-17",
}


def _deal(*, reconfirm_by: datetime | None = None) -> DealBuilder:
    built = (
        DealBuilder()
        .of(
            WantedBuilder()
            .of(
                GigSheetBuilder()
                .organized_by("organizer@example.test")
                .with_contact("Ana")
                .with_venue("La sala", "Vitoria-Gasteiz")
                .on(date(2030, 1, 19))
            )
            .for_piece("pantalla de bajo")
        )
        .with_supplier("supplier@example.test")
        .accepted_by_both()
    )
    if reconfirm_by is not None:
        built = built.to_reconfirm_by(reconfirm_by)
    return built


def _reconfirmed() -> SavedDeal:
    """Set at 17:00 and 0:30 and reconfirmed."""
    return (
        _deal(reconfirm_by=datetime(2030, 1, 17, 23, tzinfo=UTC))
        .reconfirmed_at(datetime(2030, 1, 1, tzinfo=UTC))
        .save()
    )


def test_sets_the_two_times_and_the_last_day_to_reconfirm(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _deal().save()
    sign_in(client, outbox, "organizer@example.test")

    set_ = client.put(f"/deals/{saved.deal.id}/times", json=TIMES)

    assert set_.status_code == 200
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["state"] == "times_set"
    assert read["delivery_time"] == "17:00:00"
    assert read["pickup_time"] == "00:30:00"
    assert read["reconfirm_until"] == "2030-01-17"
    # The day ends at midnight at the venue, an hour ahead of UTC in winter.
    assert read["reconfirm_by"] == "2030-01-17T23:00:00Z"


def test_asks_whoever_rents_the_piece_to_reconfirm(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _deal().save()
    sign_in(client, outbox, "organizer@example.test")

    client.put(f"/deals/{saved.deal.id}/times", json=TIMES)

    sent = outbox.last_to("supplier@example.test")
    assert sent.subject == (
        "bookliner - Ana: Reconfirma hasta el jueves 17 · pantalla de bajo, "
        "La sala, sábado 19"
    )
    assert sent.body == (
        "Ana ha fijado las horas del sábado 19 de enero en La sala:\n"
        "Entrega: a las 17:00, antes de la prueba de sonido.\n"
        "Recogida: a las 0:30, al acabar.\n\n"
        "Si te van bien, reconfírmalo hasta el jueves 17 de enero:\n"
        f"http://localhost:3000/tratos/{saved.deal.id}\n\n"
        "Si no te van bien, llama a Ana: 611 111 111. Si no lo reconfirmas a "
        "tiempo, el trato se cancela."
    )


def test_a_change_before_reconfirming_asks_again_with_the_new_times(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _deal(reconfirm_by=datetime(2030, 1, 16, 23, tzinfo=UTC)).save()
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={
            "delivery_time": "16:30",
            "pickup_time": "00:30",
            "reconfirm_until": "2030-01-18",
        },
    )

    sent = outbox.last_to("supplier@example.test")
    assert sent.subject == (
        "bookliner - Ana: Reconfirma hasta el viernes 18 · pantalla de bajo, "
        "La sala, sábado 19"
    )
    assert sent.body == (
        "Ana ha cambiado las horas del sábado 19 de enero en La sala:\n"
        "Entrega: a las 16:30, antes de la prueba de sonido.\n"
        "Recogida: a las 0:30, al acabar.\n\n"
        "Si te van bien, reconfírmalo hasta el viernes 18 de enero:\n"
        f"http://localhost:3000/tratos/{saved.deal.id}\n\n"
        "Si no te van bien, llama a Ana: 611 111 111. Si no lo reconfirmas a "
        "tiempo, el trato se cancela."
    )
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["reconfirm_until"] == "2030-01-18"
    assert read["delivery_time"] == "16:30:00"


def test_refuses_to_set_them_without_the_last_day_to_reconfirm(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _deal().save()
    sign_in(client, outbox, "organizer@example.test")

    set_ = client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "17:00", "pickup_time": "00:30"},
    )

    assert set_.status_code == 422
    assert set_.json() == {"code": "reconfirm_until_missing"}
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "closed"


def test_refuses_a_last_day_to_reconfirm_already_gone(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _deal().save()
    sign_in(client, outbox, "organizer@example.test")

    set_ = client.put(
        f"/deals/{saved.deal.id}/times", json={**TIMES, "reconfirm_until": "2029-12-31"}
    )

    assert set_.status_code == 422
    assert set_.json() == {"code": "reconfirm_until_out_of_range"}
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "closed"


def test_today_and_the_day_of_the_gig_are_last_days_to_reconfirm(
    client: TestClient, outbox: Outbox
) -> None:
    today = _deal().save()
    gig_day = _deal().save()
    sign_in(client, outbox, "organizer@example.test")

    by_today = client.put(
        f"/deals/{today.deal.id}/times", json={**TIMES, "reconfirm_until": "2030-01-01"}
    )
    by_gig_day = client.put(
        f"/deals/{gig_day.deal.id}/times",
        json={**TIMES, "reconfirm_until": "2030-01-19"},
    )

    assert by_today.status_code == 200
    assert by_gig_day.status_code == 200
    read_today = client.get(f"/deals/{today.deal.id}").json()
    read_gig_day = client.get(f"/deals/{gig_day.deal.id}").json()
    assert read_today["reconfirm_until"] == "2030-01-01"
    assert read_gig_day["reconfirm_until"] == "2030-01-19"


def test_sets_nothing_if_the_email_is_not_sent(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _deal().save()
    sign_in(client, outbox, "organizer@example.test")
    outbox.stop_answering()

    set_ = client.put(f"/deals/{saved.deal.id}/times", json=TIMES)

    assert set_.status_code == 503
    outbox.start_answering()
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "closed"


def test_a_change_after_reconfirming_asks_to_reconfirm_the_new_time(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:30", "pickup_time": "00:30"},
    )

    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["state"] == "times_set"
    assert read["changed_times"] == ["delivery"]
    assert read["reconfirm_until"] == "2030-01-17"


def test_tells_whoever_rents_the_piece_the_new_time_of_delivery(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:30", "pickup_time": "00:30"},
    )

    sent = outbox.last_to("supplier@example.test")
    assert sent.subject == (
        "bookliner - Ana: Nueva hora, reconfírmala · pantalla de bajo, La sala, "
        "sábado 19"
    )
    assert sent.body == (
        "Ana ha cambiado la hora de entrega de tu pantalla de bajo en La sala, "
        "el sábado 19 de enero:\n"
        "Entrega: a las 16:30. Antes era a las 17:00.\n"
        "Recogida: a las 0:30, como estaba.\n\n"
        "Reconfirma la nueva hora en el trato:\n"
        f"http://localhost:3000/tratos/{saved.deal.id}\n\n"
        "Si ya no te va bien, di desde el mismo enlace que no puedes: el trato "
        "se cancela y Ana lo sabrá al momento."
    )


def test_a_change_after_reconfirming_is_never_cancelled_for_silence(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:30", "pickup_time": "00:30"},
    )

    clock.set(datetime(2030, 1, 18, 12, tzinfo=UTC))

    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "times_set"


def test_a_change_on_the_day_of_the_gig_asks_to_reconfirm_it(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")
    clock.set(datetime(2030, 1, 19, 10, tzinfo=UTC))

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:30", "pickup_time": "00:30"},
    )

    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["state"] == "times_set"
    assert "set_final_times" in read["actions"]


def test_the_same_times_after_reconfirming_change_nothing(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "17:00", "pickup_time": "00:30"},
    )

    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["state"] == "reconfirmed"
    assert outbox.sent_to("supplier@example.test") == []


def test_a_change_after_reconfirming_keeps_its_last_day(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={**TIMES, "delivery_time": "16:30", "reconfirm_until": "2030-01-02"},
    )

    assert client.get(f"/deals/{saved.deal.id}").json()["reconfirm_until"] == (
        "2030-01-17"
    )


def test_tells_the_time_of_delivery_that_was_reconfirmed_as_the_one_before(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:30", "pickup_time": "00:30"},
    )

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:00", "pickup_time": "00:30"},
    )

    sent = outbox.last_to("supplier@example.test")
    assert "Entrega: a las 16:00. Antes era a las 17:00.\n" in sent.body


def test_tells_the_new_time_of_pickup_also_on_the_day_of_the_gig(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")
    clock.set(datetime(2030, 1, 19, 10, tzinfo=UTC))

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "17:00", "pickup_time": "01:00"},
    )

    sent = outbox.last_to("supplier@example.test")
    assert sent.subject == (
        "bookliner - Ana: Nueva hora, reconfírmala · pantalla de bajo, La sala, "
        "sábado 19"
    )
    assert sent.body == (
        "Ana ha cambiado la hora de recogida de tu pantalla de bajo en La sala, "
        "el sábado 19 de enero:\n"
        "Entrega: a las 17:00, como estaba.\n"
        "Recogida: a la 1:00. Antes era a las 0:30.\n\n"
        "Reconfirma la nueva hora en el trato:\n"
        f"http://localhost:3000/tratos/{saved.deal.id}\n\n"
        "Si ya no te va bien, di desde el mismo enlace que no puedes: el trato "
        "se cancela y Ana lo sabrá al momento."
    )


def test_tells_whoever_rents_the_piece_both_new_times_once_the_two_changed(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _reconfirmed()
    sign_in(client, outbox, "organizer@example.test")
    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "17:00", "pickup_time": "01:00"},
    )

    client.put(
        f"/deals/{saved.deal.id}/times",
        json={"delivery_time": "16:30", "pickup_time": "01:00"},
    )

    sent = outbox.last_to("supplier@example.test")
    assert sent.subject == (
        "bookliner - Ana: Nuevas horas, reconfírmalas · pantalla de bajo, "
        "La sala, sábado 19"
    )
    assert sent.body == (
        "Ana ha cambiado las horas de entrega y de recogida de tu pantalla de "
        "bajo en La sala, el sábado 19 de enero:\n"
        "Entrega: a las 16:30. Antes era a las 17:00.\n"
        "Recogida: a la 1:00. Antes era a las 0:30.\n\n"
        "Reconfirma las nuevas horas en el trato:\n"
        f"http://localhost:3000/tratos/{saved.deal.id}\n\n"
        "Si ya no te va bien, di desde el mismo enlace que no puedes: el trato "
        "se cancela y Ana lo sabrá al momento."
    )


def test_says_one_o_clock_in_the_singular_when_asking_to_reconfirm(
    client: TestClient, outbox: Outbox
) -> None:
    saved = _deal().save()
    sign_in(client, outbox, "organizer@example.test")

    client.put(f"/deals/{saved.deal.id}/times", json={**TIMES, "pickup_time": "01:30"})

    sent = outbox.last_to("supplier@example.test")
    assert "Recogida: a la 1:30, al acabar.\n" in sent.body
