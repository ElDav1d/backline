"""Where FastAPI mounts each port on its adapter.

The tests replace the database address, the clock and the mailer here, and
only from the root conftest.py.
"""

import os
from collections.abc import Iterator
from typing import Annotated

import psycopg
from fastapi import Depends

from app.adapters.clock import SystemClock
from app.adapters.email import SmtpMailer
from app.adapters.postgres.health_repository import PostgresHealthRepository
from app.application.ports import Clock, HealthRepository, Mailer


def get_database_url() -> str:
    return os.environ["DATABASE_URL"]


def get_connection(
    database_url: Annotated[str, Depends(get_database_url)],
) -> Iterator[psycopg.Connection]:
    with psycopg.connect(database_url) as connection:
        yield connection


def get_clock() -> Clock:
    return SystemClock()


def get_mailer() -> Mailer:
    return SmtpMailer()


def get_health_repository(
    connection: Annotated[psycopg.Connection, Depends(get_connection)],
) -> HealthRepository:
    return PostgresHealthRepository(connection)
