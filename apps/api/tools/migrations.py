"""Rehearses every migration up and down, on a database of its own.

uv run python -m tools.migrations

Each migration goes up and back down, and then the schema has to be the same
as before: this compares a dump of the schema before going up with one after
coming down, whatever the order of the columns of each table, since a column
dropped and added back comes back last. Then the whole chain goes down and up
once more.
"""

import difflib
import subprocess
import sys
from pathlib import Path

from alembic.script import ScriptDirectory

from tools.database import (
    API_ROOT,
    alembic_config,
    database_name,
    downgrade,
    drop_database,
    recreate_database,
    upgrade,
)


def schema(name: str) -> list[str]:
    """The dump of a database's schema, by the pg_dump of the PostgreSQL that
    `compose.yaml` starts, the same version as the server."""
    dumped = subprocess.run(
        [
            *("docker", "compose", "exec", "-T", "postgres"),
            *("pg_dump", "--schema-only", "--username", "postgres"),
            # Alembic's own table, where it writes down the revision.
            *("--exclude-table", "public.alembic_version", name),
        ],
        cwd=API_ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    # pg_dump guards its output with a key it draws anew each time.
    return [
        line
        for line in dumped.stdout.splitlines(keepends=True)
        if not line.startswith(("\\restrict", "\\unrestrict"))
    ]


def without_column_order(dump: list[str]) -> list[str]:
    """The dump with the columns of each table sorted, and without the comma
    that ends each one: a column dropped and added back comes back last."""
    found: list[str] = []
    columns: list[str] | None = None
    for line in dump:
        if columns is None:
            found.append(line)
            if line.startswith("CREATE TABLE ") and line.rstrip().endswith("("):
                columns = []
        elif line.startswith(")"):
            found += [*sorted(columns), line]
            columns = None
        else:
            columns.append(line.rstrip("\n").removesuffix(",") + "\n")
    return found


def difference(before: list[str], after: list[str]) -> str:
    """How the schema after differs from the one before, whatever the order of
    the columns of each table. Empty if they are the same."""
    return "".join(
        difflib.unified_diff(
            without_column_order(before),
            without_column_order(after),
            "antes",
            "después",
        )
    )


def rehearse(name: str, versions: Path | None = None) -> None:
    """Rehearses the migrations of `versions`, or else the API's, on the
    database `name`, and exits with the difference if one does not leave the
    schema as it was."""
    url = recreate_database(name)
    try:
        scripts = ScriptDirectory.from_config(alembic_config(url, versions))
        for migration in reversed(list(scripts.walk_revisions())):
            before = schema(name)
            upgrade(url, migration.revision, versions)
            downgrade(url, str(migration.down_revision or "base"), versions)
            changed = difference(before, schema(name))
            if changed:
                sys.exit(
                    f"La migración {migration.revision} no deja el esquema como"
                    " estaba al volver atrás. docs/agents/testing/server/"
                    f"migrations-and-contract.md.\n{changed}"
                )
            upgrade(url, migration.revision, versions)
        downgrade(url, versions=versions)
        upgrade(url, versions=versions)
    finally:
        drop_database(name)


def main() -> None:
    rehearse(database_name("migrations"))


if __name__ == "__main__":
    main()
