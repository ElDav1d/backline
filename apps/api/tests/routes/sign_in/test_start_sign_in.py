import re
from concurrent.futures import ThreadPoolExecutor

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.session import sign_in


def test_sends_a_6_digit_code_and_a_link_when_someone_asks_for_access(
    client: TestClient, outbox: Outbox
) -> None:
    asked = client.post("/sign-in", json={"email": "organizer@example.test"})

    assert asked.status_code == 204
    sent = outbox.last_to("organizer@example.test")
    assert sent.subject == "Tu código para entrar en noroadie"
    body = sent.body
    assert re.search(r"\b\d{6}\b", body)
    assert re.search(r"https?://\S+/sign-in\?token=[\w-]{32,}", body)


def test_answers_the_same_whether_or_not_the_address_was_used_before(
    client: TestClient, outbox: Outbox
) -> None:
    sign_in(client, outbox, "organizer@example.test")

    known = client.post("/sign-in", json={"email": "organizer@example.test"})
    unknown = client.post("/sign-in", json={"email": "supplier@example.test"})

    assert (known.status_code, known.content) == (unknown.status_code, unknown.content)
    assert len(outbox.sent_to("organizer@example.test")) == 2
    assert len(outbox.sent_to("supplier@example.test")) == 1


def test_returns_429_when_an_address_asks_for_a_sixth_code_within_an_hour(
    client: TestClient, outbox: Outbox
) -> None:
    for _ in range(5):
        client.post("/sign-in", json={"email": "organizer@example.test"})

    asked = client.post("/sign-in", json={"email": "organizer@example.test"})

    assert asked.status_code == 429
    assert asked.json() == {"code": "too_many_requests"}
    assert len(outbox.sent_to("organizer@example.test")) == 5


def test_sends_again_to_an_address_an_hour_after_it_reached_its_limit(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    for _ in range(5):
        client.post("/sign-in", json={"email": "organizer@example.test"})

    clock.advance(hours=1)
    asked = client.post("/sign-in", json={"email": "organizer@example.test"})

    assert asked.status_code == 204
    assert len(outbox.sent_to("organizer@example.test")) == 6


def test_sends_five_codes_when_an_address_asks_for_ten_at_once(
    client: TestClient, outbox: Outbox
) -> None:
    with ThreadPoolExecutor(max_workers=10) as requests:
        asked = list(
            requests.map(
                lambda _: (
                    client.post(
                        "/sign-in", json={"email": "organizer@example.test"}
                    ).status_code
                ),
                range(10),
            )
        )

    assert sorted(asked) == [204] * 5 + [429] * 5
    assert len(outbox.sent_to("organizer@example.test")) == 5


def test_returns_429_when_an_origin_asks_for_a_21st_code_within_an_hour(
    client: TestClient, outbox: Outbox
) -> None:
    for n in range(20):
        client.post("/sign-in", json={"email": f"organizer{n}@example.test"})

    asked = client.post("/sign-in", json={"email": "supplier@example.test"})

    assert asked.status_code == 429
    assert asked.json() == {"code": "too_many_requests"}
    assert outbox.sent_to("supplier@example.test") == []


def test_counts_the_address_it_sees_when_a_request_names_another_without_the_secret(
    client: TestClient, outbox: Outbox
) -> None:
    for n in range(20):
        client.post(
            "/sign-in",
            json={"email": f"organizer{n}@example.test"},
            headers={"X-Web-Client-Ip": f"198.51.100.{n}"},
        )

    asked = client.post(
        "/sign-in",
        json={"email": "supplier@example.test"},
        headers={"X-Web-Client-Ip": "198.51.100.20"},
    )

    assert asked.status_code == 429
    assert outbox.sent_to("supplier@example.test") == []


def test_counts_each_address_the_web_names_with_the_secret(
    client: TestClient, outbox: Outbox, web_proxy_secret: str
) -> None:
    asked = [
        client.post(
            "/sign-in",
            json={"email": f"organizer{n}@example.test"},
            headers={
                "X-Web-Client-Ip": f"198.51.100.{n}",
                "X-Web-Proxy-Secret": web_proxy_secret,
            },
        ).status_code
        for n in range(21)
    ]

    assert asked == [204] * 21
    assert len(outbox.sent_to("organizer20@example.test")) == 1


def test_returns_429_when_the_web_names_the_same_address_for_a_21st_code_with_the_secret(
    client: TestClient, outbox: Outbox, web_proxy_secret: str
) -> None:
    for n in range(20):
        client.post(
            "/sign-in",
            json={"email": f"organizer{n}@example.test"},
            headers={
                "X-Web-Client-Ip": "198.51.100.7",
                "X-Web-Proxy-Secret": web_proxy_secret,
            },
        )

    asked = client.post(
        "/sign-in",
        json={"email": "supplier@example.test"},
        headers={
            "X-Web-Client-Ip": "198.51.100.7",
            "X-Web-Proxy-Secret": web_proxy_secret,
        },
    )

    assert asked.status_code == 429
    assert outbox.sent_to("supplier@example.test") == []


def test_counts_the_address_it_sees_when_a_request_names_another_with_a_made_up_secret(
    client: TestClient, outbox: Outbox, web_proxy_secret: str
) -> None:
    for n in range(20):
        client.post(
            "/sign-in",
            json={"email": f"organizer{n}@example.test"},
            headers={
                "X-Web-Client-Ip": f"198.51.100.{n}",
                "X-Web-Proxy-Secret": "made-up",
            },
        )

    asked = client.post(
        "/sign-in",
        json={"email": "supplier@example.test"},
        headers={
            "X-Web-Client-Ip": "198.51.100.20",
            "X-Web-Proxy-Secret": "made-up",
        },
    )

    assert asked.status_code == 429
    assert outbox.sent_to("supplier@example.test") == []


def test_counts_the_address_it_sees_when_the_secret_is_empty_on_both_sides(
    client: TestClient, outbox: Outbox, empty_web_proxy_secret: None
) -> None:
    for n in range(20):
        client.post(
            "/sign-in",
            json={"email": f"organizer{n}@example.test"},
            headers={
                "X-Web-Client-Ip": f"198.51.100.{n}",
                "X-Web-Proxy-Secret": "",
            },
        )

    asked = client.post(
        "/sign-in",
        json={"email": "supplier@example.test"},
        headers={
            "X-Web-Client-Ip": "198.51.100.20",
            "X-Web-Proxy-Secret": "",
        },
    )

    assert asked.status_code == 429
    assert outbox.sent_to("supplier@example.test") == []


def test_sends_twenty_codes_when_an_origin_asks_for_thirty_at_once(
    client: TestClient, outbox: Outbox
) -> None:
    with ThreadPoolExecutor(max_workers=30) as requests:
        asked = list(
            requests.map(
                lambda n: (
                    client.post(
                        "/sign-in", json={"email": f"organizer{n}@example.test"}
                    ).status_code
                ),
                range(30),
            )
        )

    assert sorted(asked) == [204] * 20 + [429] * 10
    sent = [n for n in range(30) if outbox.sent_to(f"organizer{n}@example.test")]
    assert len(sent) == 20


def test_returns_503_when_the_email_provider_does_not_answer_in_time(
    client: TestClient, outbox: Outbox
) -> None:
    outbox.stop_answering()

    asked = client.post("/sign-in", json={"email": "organizer@example.test"})

    assert asked.status_code == 503
    assert asked.json() == {"code": "email_not_sent"}
    assert outbox.sent_to("organizer@example.test") == []


def test_returns_422_when_the_email_is_not_an_address(
    client: TestClient, outbox: Outbox
) -> None:
    asked = client.post("/sign-in", json={"email": "organizer"})

    assert asked.status_code == 422
    assert asked.json() == {"code": "validation_failed"}
    assert outbox.sent_to("organizer") == []
