"""Rehearses every migration up and down, on a database of its own.

uv run python -m tools.migrations
"""

from tools.database import (
    database_name,
    downgrade,
    drop_database,
    recreate_database,
    upgrade,
)


def main() -> None:
    name = database_name("migrations")
    url = recreate_database(name)
    try:
        upgrade(url)
        downgrade(url)
        upgrade(url)
    finally:
        drop_database(name)


if __name__ == "__main__":
    main()
