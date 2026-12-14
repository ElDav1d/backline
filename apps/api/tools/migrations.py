"""Rehearses every migration up and down, on a database of its own.

uv run python -m tools.migrations

Each migration goes up and back down, and then the schema has to be the same
as before: this compares a dump of the schema before going up with one after
coming down. Then the whole chain goes down and up once more.
"""

import difflib
import subprocess
import sys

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


def main() -> None:
    name = database_name("migrations")
    url = recreate_database(name)
    try:
        scripts = ScriptDirectory.from_config(alembic_config(url))
        for migration in reversed(list(scripts.walk_revisions())):
            before = schema(name)
            upgrade(url, migration.revision)
            downgrade(url, str(migration.down_revision or "base"))
            after = schema(name)
            if after != before:
                difference = "".join(
                    difflib.unified_diff(before, after, "antes", "después")
                )
                sys.exit(
                    f"La migración {migration.revision} no deja el esquema como"
                    " estaba al volver atrás. docs/agents/testing/server/"
                    f"migrations-and-contract.md.\n{difference}"
                )
            upgrade(url, migration.revision)
        downgrade(url)
        upgrade(url)
    finally:
        drop_database(name)


if __name__ == "__main__":
    main()
