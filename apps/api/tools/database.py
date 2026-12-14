"""The databases each working copy creates for itself.

Every working copy shares one PostgreSQL instance (compose.yaml) and creates
its own databases in it, named after the folder it lives in, so two sessions
never step on each other.
"""

import hashlib
import os
from pathlib import Path

import psycopg
from alembic import command
from alembic.config import Config
from psycopg import sql

API_ROOT = Path(__file__).resolve().parent.parent
SERVER_URL = os.environ.get(
    "POSTGRES_URL", "postgresql://postgres:postgres@localhost:5432/postgres"
)


def database_name(purpose: str) -> str:
    working_copy = hashlib.sha256(str(API_ROOT).encode()).hexdigest()[:8]
    return f"backline_{working_copy}_{purpose}"


def database_url(name: str) -> str:
    return psycopg.conninfo.make_conninfo(SERVER_URL, dbname=name)


def recreate_database(name: str) -> str:
    """Drops the database if it exists, creates it empty and returns its URL."""
    drop_database(name)
    with psycopg.connect(SERVER_URL, autocommit=True) as server:
        server.execute(sql.SQL("create database {}").format(sql.Identifier(name)))
    return database_url(name)


def drop_database(name: str) -> None:
    with psycopg.connect(SERVER_URL, autocommit=True) as server:
        server.execute(
            sql.SQL("drop database if exists {} with (force)").format(
                sql.Identifier(name)
            )
        )


def alembic_config(url: str, versions: Path | None = None) -> Config:
    """With `versions`, the migrations of that folder instead of the API's, as
    the tests of the rehearsal do."""
    config = Config(API_ROOT / "alembic.ini")
    config.attributes["database_url"] = url
    if versions is not None:
        config.set_main_option("path_separator", "os")
        config.set_main_option("version_locations", str(versions))
    return config


def upgrade(url: str, to: str = "head", versions: Path | None = None) -> None:
    command.upgrade(alembic_config(url, versions), to)


def downgrade(url: str, to: str = "base", versions: Path | None = None) -> None:
    command.downgrade(alembic_config(url, versions), to)
