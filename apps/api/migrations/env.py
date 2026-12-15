"""Runs the migrations, written by hand, against one database.

The database comes from whoever calls Alembic (tools/database.py), or else
from DATABASE_URL.

Alembic says each migration it runs, at the INFO level, so that the log of
the deploy tells which ones it applied. basicConfig does nothing when logging
is already set up, as it is in the tests.
"""

import logging
import os

import psycopg
from alembic import context
from sqlalchemy import create_engine

logging.basicConfig(level=logging.INFO, format="%(message)s")

url: str = context.config.attributes.get("database_url") or os.environ["DATABASE_URL"]
engine = create_engine("postgresql+psycopg://", creator=lambda: psycopg.connect(url))

with engine.connect() as connection:
    context.configure(connection=connection)
    with context.begin_transaction():
        context.run_migrations()
