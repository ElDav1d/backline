from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.answer import looking_when_it_answers
from tests.session import code_in


def test_opens_a_session_when_the_code_is_right(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)

    confirmed = client.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": code}
    )

    assert confirmed.status_code == 204
    assert client.get("/session").json() == {"email": "organizer@example.test"}


def test_keeps_the_session_in_a_cookie_that_scripts_cannot_read(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)

    confirmed = client.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": code}
    )

    assert "httponly" in confirmed.headers["set-cookie"].lower()
    assert client.get("/session").status_code == 200


def test_marks_the_session_cookie_secure_in_the_deployment(
    client: TestClient, outbox: Outbox, secure_cookies: None
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)

    # Over http: Secure has to come from the configuration, not from how the
    # request arrived.
    confirmed = client.post(
        "http://testserver/sign-in/code",
        json={"email": "organizer@example.test", "code": code},
    )

    assert "secure" in confirmed.headers["set-cookie"].lower()
    assert client.get("/session").status_code == 200


def test_the_session_is_open_by_the_time_the_answer_arrives(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)
    # What a browser would get if it used the cookie as soon as it arrived.
    read_with: list[int] = []
    browser = looking_when_it_answers(
        client,
        lambda cookie: read_with.append(
            client.get("/session", headers={"cookie": cookie}).status_code
        ),
    )

    confirmed = browser.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": code}
    )

    assert confirmed.status_code == 204
    assert read_with == [200]
    assert client.get("/session").status_code == 200


def test_returns_400_when_the_code_is_wrong(client: TestClient, outbox: Outbox) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)
    wrong = "000000" if code != "000000" else "111111"

    confirmed = client.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": wrong}
    )

    assert confirmed.status_code == 400
    assert confirmed.json() == {"code": "wrong_code", "attempts_left": 4}
    assert client.get("/session").status_code == 401


def test_counts_down_the_attempts_left_with_each_wrong_code(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)
    wrong = "000000" if code != "000000" else "111111"

    left = [
        client.post(
            "/sign-in/code", json={"email": "organizer@example.test", "code": wrong}
        ).json()["attempts_left"]
        for _ in range(5)
    ]

    assert left == [4, 3, 2, 1, 0]
    assert client.get("/session").status_code == 401


def test_returns_400_when_the_code_is_used_a_second_time(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)
    body = {"email": "organizer@example.test", "code": code}
    client.post("/sign-in/code", json=body)
    client.delete("/session")

    confirmed = client.post("/sign-in/code", json=body)

    assert confirmed.status_code == 400
    assert confirmed.json() == {"code": "code_expired"}
    assert client.get("/session").status_code == 401


def test_returns_400_when_the_code_is_used_after_10_minutes(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)

    clock.advance(minutes=10)
    confirmed = client.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": code}
    )

    assert confirmed.status_code == 400
    assert confirmed.json() == {"code": "code_expired"}
    assert client.get("/session").status_code == 401


def test_returns_400_when_the_right_code_comes_after_five_wrong_attempts(
    client: TestClient, outbox: Outbox
) -> None:
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5):
        client.post(
            "/sign-in/code", json={"email": "organizer@example.test", "code": wrong}
        )

    confirmed = client.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": code}
    )

    assert confirmed.status_code == 400
    assert confirmed.json() == {"code": "code_expired"}
    assert client.get("/session").status_code == 401


def test_returns_429_when_the_right_code_comes_after_ten_wrong_attempts_in_a_day(
    client: TestClient, outbox: Outbox
) -> None:
    for _ in range(2):
        client.post("/sign-in", json={"email": "organizer@example.test"})
        code = code_in(outbox.last_to("organizer@example.test").body)
        wrong = "000000" if code != "000000" else "111111"
        for _ in range(5):
            client.post(
                "/sign-in/code",
                json={"email": "organizer@example.test", "code": wrong},
            )
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)

    confirmed = client.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": code}
    )

    assert confirmed.status_code == 429
    assert confirmed.json() == {"code": "too_many_requests"}
    assert client.get("/session").status_code == 401


def test_opens_a_session_a_day_after_the_address_reached_its_wrong_attempts_limit(
    client: TestClient, outbox: Outbox, clock: FixedClock
) -> None:
    for _ in range(2):
        client.post("/sign-in", json={"email": "organizer@example.test"})
        code = code_in(outbox.last_to("organizer@example.test").body)
        wrong = "000000" if code != "000000" else "111111"
        for _ in range(5):
            client.post(
                "/sign-in/code",
                json={"email": "organizer@example.test", "code": wrong},
            )

    clock.advance(days=1)
    client.post("/sign-in", json={"email": "organizer@example.test"})
    code = code_in(outbox.last_to("organizer@example.test").body)
    confirmed = client.post(
        "/sign-in/code", json={"email": "organizer@example.test", "code": code}
    )

    assert confirmed.status_code == 204
    assert client.get("/session").json() == {"email": "organizer@example.test"}
