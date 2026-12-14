"""Asking the system for the time, checked by `tools.system_time`."""

from tools.system_time import offences


def lines_of(found: list[str]) -> list[str]:
    return [offence.split(": ")[0] for offence in found]


def test_rejects_asking_the_system_for_the_time_outside_the_clock() -> None:
    source = (
        "import datetime\n"
        "from time import time\n"
        "a = datetime.datetime.now(UTC)\n"
        "b = date.today()\n"
        "c = time.time()\n"
    )

    found = offences("app/application/deal.py", source)

    assert lines_of(found) == [
        "app/application/deal.py:2",
        "app/application/deal.py:3",
        "app/application/deal.py:4",
        "app/application/deal.py:5",
    ]


def test_lets_the_clock_adapter_ask_the_system() -> None:
    source = "def now(self):\n    return datetime.now(UTC)\n"

    assert offences("app/adapters/clock.py", source) == []


def test_lets_the_clock_port_through() -> None:
    assert offences("app/application/deal.py", "now = clock.now()\n") == []


def test_rejects_now_in_a_query_and_in_a_migration() -> None:
    query = 'QUERY = "update deal set cancelled_at = now() where id = %s"\n'
    migration = (
        'op.execute("create table a (at timestamptz default current_timestamp)")\n'
    )

    in_a_query = offences("app/adapters/postgres/deal_repository.py", query)
    in_a_migration = offences("migrations/versions/0004_a.py", migration)

    assert lines_of(in_a_query) == ["app/adapters/postgres/deal_repository.py:1"]
    assert lines_of(in_a_migration) == ["migrations/versions/0004_a.py:1"]


def test_leaves_a_docstring_that_says_now_alone() -> None:
    source = '"""Nothing here calls now() in the SQL."""\n'

    assert offences("app/adapters/postgres/deal_repository.py", source) == []
