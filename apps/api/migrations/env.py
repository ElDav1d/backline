"""Runs the migrations, written by hand, against one database.

The database comes from whoever calls Alembic (tools/database.py), or else
from DATABASE_URL.
"""

import os

import psycopg
from alembic import context
from sqlalchemy import create_engine

url: str = context.config.attributes.get("database_url") or os.environ["DATABASE_URL"]
engine = create_engine("postgresql+psycopg://", creator=lambda: psycopg.connect(url))

with engine.connect() as connection:
    context.configure(connection=connection)
    with context.begin_transaction():
        context.run_migrations()
