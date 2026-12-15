"""The rules of the server's tests, checked by `tools.server_tests`."""

from tools.server_tests import Route, conftests, offences

ROUTES: set[Route] = {
    ("get", "/deals/{deal_id}"),
    ("post", "/deals/{deal_id}/cancellation"),
    ("get", "/health"),
}
ROUTE_TEST = "tests/routes/deal/test_cancel_deal.py"
DOMAIN_TABLE = "tests/domain/test_deal.py"

# This file is checked too, so an email that is not fake is not written here
# in one piece.
REAL_DOMAIN = "@" + "gmail.com"


def lines_of(found: list[str]) -> list[str]:
    return [offence.split(": ")[0] for offence in found]


def test_rejects_a_double_outside_the_root_conftest() -> None:
    source = (
        "from unittest.mock import patch\n"
        "from freezegun import freeze_time\n"
        "def test_a(monkeypatch):\n"
        "    app.dependency_overrides[get_clock] = lambda: clock\n"
    )

    found = offences("tests/routes/deal/helpers.py", source, ROUTES)

    assert lines_of(found) == [
        "tests/routes/deal/helpers.py:1",
        "tests/routes/deal/helpers.py:2",
        "tests/routes/deal/helpers.py:2",
        "tests/routes/deal/helpers.py:3",
        "tests/routes/deal/helpers.py:4",
    ]


def test_rejects_a_double_asked_for_by_its_text_outside_the_root_conftest() -> None:
    source = (
        "def test_a(request):\n"
        '    patcher = request.getfixturevalue("monkeypatch")\n'
        '    overrides = getattr(app, "dependency_overrides")\n'
        "    fixture = request.getfixturevalue(name)\n"
    )

    found = offences("tests/routes/deal/helpers.py", source, ROUTES)

    assert lines_of(found) == [
        "tests/routes/deal/helpers.py:2",
        "tests/routes/deal/helpers.py:2",
        "tests/routes/deal/helpers.py:3",
        "tests/routes/deal/helpers.py:4",
    ]


def test_lets_the_root_conftest_ask_for_a_fixture_by_its_text() -> None:
    source = 'def clock(request):\n    return request.getfixturevalue("monkeypatch")\n'

    assert offences("tests/conftest.py", source, ROUTES) == []


def test_lets_the_root_conftest_use_doubles() -> None:
    source = "def outbox(monkeypatch):\n    app.dependency_overrides.clear()\n"

    assert offences("tests/conftest.py", source, ROUTES) == []


def test_rejects_a_conftest_outside_the_root_of_the_tests() -> None:
    found = conftests(["tests/conftest.py", "tests/routes/conftest.py", "conftest.py"])

    assert lines_of(found) == ["tests/routes/conftest.py", "conftest.py"]


def test_rejects_a_test_that_imports_a_repository_or_the_database_driver() -> None:
    source = (
        "import psycopg\n"
        "from app.adapters.postgres.deal_repository import PostgresDealRepository\n"
        "from app.adapters import postgres\n"
    )

    found = offences(ROUTE_TEST, source, ROUTES)

    assert lines_of(found) == [f"{ROUTE_TEST}:1", f"{ROUTE_TEST}:2", f"{ROUTE_TEST}:3"]


def test_lets_the_builders_import_the_repositories() -> None:
    source = "import psycopg\nfrom app.adapters.postgres import deal_repository\n"

    assert offences("tests/builders.py", source, ROUTES) == []


def test_rejects_an_async_route_test_that_writes_and_then_does_not_read() -> None:
    source = (
        "async def test_returns_200_when_cancelled(client):\n"
        '    cancelled = await client.post(f"/deals/{deal.id}/cancellation")\n'
        "\n"
        "    assert cancelled.status_code == 200\n"
    )

    assert lines_of(offences(ROUTE_TEST, source, ROUTES)) == [f"{ROUTE_TEST}:1"]


def test_rejects_a_route_test_that_writes_and_then_does_not_read() -> None:
    source = (
        "def test_returns_200_when_cancelled(client):\n"
        '    cancelled = client.post(f"/deals/{deal.id}/cancellation")\n'
        "\n"
        "    assert cancelled.status_code == 200\n"
    )

    found = offences(ROUTE_TEST, source, ROUTES)

    assert lines_of(found) == [f"{ROUTE_TEST}:1"]
    assert "Quien escribe, lee después" in found[0]


def test_lets_a_route_test_that_reads_over_http_after_writing_through() -> None:
    source = (
        "def test_returns_200_when_cancelled(client):\n"
        '    cancelled = client.post(f"/deals/{deal.id}/cancellation")\n'
        "\n"
        "    assert cancelled.status_code == 200\n"
        '    assert client.get(f"/deals/{deal.id}").json()["state"] == "cancelled"\n'
    )

    assert offences(ROUTE_TEST, source, ROUTES) == []


def test_lets_a_route_test_that_looks_at_the_outbox_after_writing_through() -> None:
    source = (
        "def test_notifies_the_supplier_when_cancelled(client, outbox):\n"
        '    client.post(f"/deals/{deal.id}/cancellation")\n'
        "\n"
        '    assert outbox.sent_to("supplier@example.test") != []\n'
    )

    assert offences(ROUTE_TEST, source, ROUTES) == []


def test_rejects_a_route_test_whose_read_comes_before_its_write() -> None:
    source = (
        "def test_returns_200_when_cancelled(client):\n"
        '    client.get(f"/deals/{deal.id}")\n'
        '    cancelled = client.post(f"/deals/{deal.id}/cancellation")\n'
        "\n"
        "    assert cancelled.status_code == 200\n"
    )

    assert lines_of(offences(ROUTE_TEST, source, ROUTES)) == [f"{ROUTE_TEST}:1"]


def test_does_not_count_a_method_the_route_does_not_take_as_a_write() -> None:
    source = (
        "def test_returns_405_when_the_route_does_not_take_the_method(client):\n"
        '    read = client.post("/health")\n'
        "\n"
        "    assert read.status_code == 405\n"
    )

    assert offences(ROUTE_TEST, source, ROUTES) == []


def test_rejects_two_route_tests_that_are_the_same_but_for_their_values() -> None:
    source = (
        "def test_returns_open_before_the_deadline(client):\n"
        '    read = client.get("/deals/1")\n'
        "\n"
        '    assert read.json()["state"] == "open"\n'
        "\n"
        "\n"
        "def test_returns_expired_after_the_deadline(client):\n"
        '    read = client.get("/deals/2")\n'
        "\n"
        '    assert read.json()["state"] == "expired"\n'
    )

    found = offences(ROUTE_TEST, source, ROUTES)

    assert lines_of(found) == [f"{ROUTE_TEST}:7"]
    assert "`test_returns_open_before_the_deadline`" in found[0]


def test_rejects_two_async_route_tests_that_are_the_same_but_for_their_values() -> None:
    source = (
        "async def test_returns_open_before_the_deadline(client):\n"
        '    read = await client.get("/deals/1")\n'
        "\n"
        '    assert read.json()["state"] == "open"\n'
        "\n"
        "\n"
        "async def test_returns_expired_after_the_deadline(client):\n"
        '    read = await client.get("/deals/2")\n'
        "\n"
        '    assert read.json()["state"] == "expired"\n'
    )

    assert lines_of(offences(ROUTE_TEST, source, ROUTES)) == [f"{ROUTE_TEST}:7"]


def test_lets_route_tests_that_differ_in_more_than_values_through() -> None:
    source = (
        "def test_returns_open_before_the_deadline(client):\n"
        '    read = client.get("/deals/1")\n'
        "\n"
        '    assert read.json()["state"] == "open"\n'
        "\n"
        "\n"
        "def test_returns_expired_after_the_deadline(client, clock):\n"
        "    clock.advance(days=1)\n"
        '    read = client.get("/deals/1")\n'
        "\n"
        '    assert read.json()["state"] == "expired"\n'
    )

    assert offences(ROUTE_TEST, source, ROUTES) == []


def test_rejects_parametrize_in_a_route_test() -> None:
    source = (
        "import pytest\n"
        '@pytest.mark.parametrize("state", ["open", "expired"])\n'
        "def test_returns_the_state(client, state):\n"
        '    assert client.get("/deals/1").json()["state"] == state\n'
    )

    assert lines_of(offences(ROUTE_TEST, source, ROUTES)) == [f"{ROUTE_TEST}:2"]


def test_rejects_a_domain_table_that_imports_from_outside_the_domain() -> None:
    source = (
        "from datetime import UTC, datetime\n"
        "import pytest\n"
        "from app.domain.deal import deal_state\n"
        "from app.application.deal import cancel\n"
        "from tests.builders import DealBuilder\n"
        "import fastapi\n"
    )

    found = offences(DOMAIN_TABLE, source, ROUTES)

    assert lines_of(found) == [
        f"{DOMAIN_TABLE}:4",
        f"{DOMAIN_TABLE}:5",
        f"{DOMAIN_TABLE}:6",
    ]


def test_rejects_a_domain_table_that_takes_from_the_common_setup() -> None:
    source = (
        "import pytest\n"
        '@pytest.mark.parametrize(("now", "expected"), [(1, "open")])\n'
        "def test_deal_expires_at_its_deadline(now, expected, clock):\n"
        "    assert deal_state(now) == expected\n"
    )

    found = offences(DOMAIN_TABLE, source, ROUTES)

    assert lines_of(found) == [f"{DOMAIN_TABLE}:3"]
    assert "`clock`" in found[0]


def test_rejects_an_async_domain_table_that_takes_from_the_common_setup() -> None:
    source = (
        "import pytest\n"
        '@pytest.mark.parametrize(("now", "expected"), [(1, "open")])\n'
        "async def test_deal_expires_at_its_deadline(now, expected, clock):\n"
        "    assert deal_state(now) == expected\n"
    )

    assert lines_of(offences(DOMAIN_TABLE, source, ROUTES)) == [f"{DOMAIN_TABLE}:3"]


def test_lets_a_domain_table_with_only_its_columns_through() -> None:
    source = (
        "import pytest\n"
        '@pytest.mark.parametrize("now, expected", [(1, "open")])\n'
        "def test_deal_expires_at_its_deadline(now, expected):\n"
        "    assert deal_state(now) == expected\n"
    )

    assert offences(DOMAIN_TABLE, source, ROUTES) == []


def test_rejects_an_email_that_is_not_clearly_fake() -> None:
    source = f'EMAIL = "band{REAL_DOMAIN}"\nOTHER = "band@example.test"\n'

    found = offences("tests/builders.py", source, ROUTES)

    assert lines_of(found) == ["tests/builders.py:1"]


def test_rejects_a_name_that_is_not_a_role_and_a_letter() -> None:
    source = (
        'body = {"name": "Somebody"}\n'
        'band = Band(id=1, name="Band AB")\n'
        'BandBuilder().with_name("Venue")\n'
    )

    found = offences(ROUTE_TEST, source, ROUTES)

    assert lines_of(found) == [f"{ROUTE_TEST}:1", f"{ROUTE_TEST}:2", f"{ROUTE_TEST}:3"]


def test_lets_a_role_and_a_letter_and_a_piece_through_as_a_name() -> None:
    source = (
        'body = {"name": "Band A"}\n'
        'band = Band(id=1, name="Venue B")\n'
        'BandBuilder().with_name("Supplier C")\n'
        'piece = {"name": "amp_head"}\n'
    )

    assert offences(ROUTE_TEST, source, ROUTES) == []


def test_rejects_a_band_that_is_not_a_role_and_a_letter() -> None:
    source = (
        'GigSheetBuilder().with_band("Somebody")\n'
        'GigSheetBuilder().with_band("drum_kit")\n'
        'GigSheetBuilder().with_band("Band A")\n'
    )

    found = offences(ROUTE_TEST, source, ROUTES)

    assert lines_of(found) == [f"{ROUTE_TEST}:1", f"{ROUTE_TEST}:2"]


def test_leaves_the_code_of_the_app_out_of_the_fake_data() -> None:
    source = f'SENDER = "backline{REAL_DOMAIN}"\nband = Band(name="Somebody")\n'

    assert offences("app/adapters/email.py", source, ROUTES) == []
