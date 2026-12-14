"""The rehearsal of the migrations, by `tools.migrations`."""

from pathlib import Path

import pytest

from tools.database import database_name
from tools.migrations import difference, rehearse

# Not the database of the tests nor that of the rehearsal of the real chain.
REHEARSAL = database_name("rehearsal_tests")


def dump(*lines: str) -> list[str]:
    return [f"{line}\n" for line in lines]


def test_compares_the_schema_without_the_order_of_the_columns() -> None:
    before = dump("CREATE TABLE public.a (", "    b text,", "    c text", ");")
    after = dump("CREATE TABLE public.a (", "    c text,", "    b text", ");")

    assert difference(before, after) == ""


def test_tells_a_column_that_changed() -> None:
    before = dump("CREATE TABLE public.a (", "    b text,", "    c text", ");")
    after = dump("CREATE TABLE public.a (", "    b text,", "    c bigint", ");")

    assert "+    c bigint" in difference(before, after)


def write_migration(versions: Path, revision: str, up: str, down: str) -> None:
    (versions / f"{revision}_a.py").write_text(
        "from alembic import op\n\n"
        f"revision = {revision!r}\n"
        "down_revision = None\n\n\n"
        f"def upgrade() -> None:\n    op.execute({up!r})\n\n\n"
        f"def downgrade() -> None:\n    op.execute({down!r})\n"
    )


def test_fails_with_the_difference_when_a_migration_does_not_leave_the_schema_as_it_was(
    tmp_path: Path,
) -> None:
    write_migration(
        tmp_path,
        "0001",
        up="create table a (id bigint); create table b (id bigint)",
        down="drop table a",
    )

    with pytest.raises(SystemExit) as failure:
        rehearse(REHEARSAL, versions=tmp_path)

    assert "La migración 0001 no deja el esquema como estaba" in str(failure.value)
    assert "+CREATE TABLE public.b (" in str(failure.value)


def test_passes_a_migration_that_leaves_the_schema_as_it_was(tmp_path: Path) -> None:
    write_migration(
        tmp_path,
        "0001",
        up="create table a (id bigint, b text, c text)",
        down="drop table a",
    )

    rehearse(REHEARSAL, versions=tmp_path)
