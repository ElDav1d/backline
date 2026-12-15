"""The kind of each migration, checked by `tools.migration_kinds`."""

import pytest

from tools.migration_kinds import is_structure, offences

PATH = "migrations/versions/0004_a.py"


def migration(*statements: str) -> str:
    executed = "".join(f"    op.execute({statement!r})\n" for statement in statements)
    return f'revision = "0004"\n\n\ndef upgrade() -> None:\n{executed or "    pass\n"}'


@pytest.mark.parametrize(
    ("statement", "expected"),
    [
        ("create table a (id bigint primary key)", True),
        ("create unique index on a (b)", True),
        ("create index a_b on a (b) where c is null", True),
        ("alter table a add column b text", True),
        ("alter table a add column b numeric(10, 2) default 0", False),
        ("alter table a add column b text default 'x'", False),
        ("alter table a add column b serial", False),
        ("alter table a add column b bigserial", False),
        ("alter table a add column b smallserial", False),
        ("alter table a add column b serial2", False),
        ("alter table a add column b serial4", False),
        ("alter table a add column b serial8", False),
        ("alter table a add unique (b)", False),
        ("alter table a add check (b > 0)", False),
        ("alter table a add primary key (b)", False),
        ("alter table a add exclude using gist (b with &&)", False),
        ("alter table a add column b text not null", False),
        ("alter table a add column b bigint references c", False),
        ("alter table a add column b text, add column c text", False),
        ("create table a as select * from b", False),
        ("update a set b = 1", False),
        ("delete from a", False),
        ("alter table a drop column b", False),
        ("alter table a rename column b to c", False),
        ("alter table a alter column b type bigint", False),
        ("alter table a add constraint b check (c > 0)", False),
    ],
)
def test_a_statement_is_structure_only_if_it_creates(
    statement: str, expected: bool
) -> None:
    assert is_structure(statement) is expected


def test_fails_when_a_migration_that_touches_data_has_no_row() -> None:
    source = migration("create table a (id int)", "update a set id = 1")

    found = offences(PATH, source, specified=set())

    assert len(found) == 1
    assert "la migración 0004 toca datos (`update a set id = 1`)" in found[0]


def test_passes_when_a_migration_that_touches_data_has_its_row() -> None:
    source = migration("update a set id = 1")

    assert offences(PATH, source, specified={"0004"}) == []


def test_passes_a_migration_that_is_only_structure() -> None:
    source = migration("create table a (id int); create index on a (id)")

    assert offences(PATH, source, specified=set()) == []


def test_counts_an_operation_of_alembic_that_does_not_create_as_touching_data() -> None:
    source = (
        'revision = "0004"\n\n\ndef upgrade() -> None:\n    op.drop_column("a", "b")\n'
    )

    assert len(offences(PATH, source, specified=set())) == 1


def test_counts_a_new_column_of_alembic_with_a_default_as_touching_data() -> None:
    source = (
        'revision = "0004"\n\n\ndef upgrade() -> None:\n'
        '    op.add_column("a", sa.Column("b", sa.Text(), server_default="x"))\n'
    )

    assert len(offences(PATH, source, specified=set())) == 1


def test_passes_a_new_column_of_alembic_that_may_be_null_and_has_no_default() -> None:
    source = (
        'revision = "0004"\n\n\ndef upgrade() -> None:\n'
        '    op.add_column("a", sa.Column("b", sa.Text(), nullable=True))\n'
    )

    assert offences(PATH, source, specified=set()) == []


def test_counts_a_new_column_of_alembic_that_is_computed_as_touching_data() -> None:
    source = (
        'revision = "0004"\n\n\ndef upgrade() -> None:\n'
        '    op.add_column("a", sa.Column("b", sa.Integer(), sa.Computed("c + 1")))\n'
    )

    assert len(offences(PATH, source, specified=set())) == 1
