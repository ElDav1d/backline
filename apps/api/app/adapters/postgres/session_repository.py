from datetime import datetime
from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

from app.domain.session import Session


class PostgresSessionRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def add(self, token_digest: str, session: Session) -> None:
        self._connection.execute(
            "insert into session (token_digest, email, last_used_at)"
            " values (%s, %s, %s)",
            (token_digest, session.email, session.last_used_at),
        )

    def find(self, token_digest: str) -> Session | None:
        with self._connection.cursor(row_factory=class_row(Session)) as cursor:
            return cursor.execute(
                "select email, last_used_at from session where token_digest = %s",
                (token_digest,),
            ).fetchone()

    def touch(self, token_digest: str, last_used_at: datetime) -> None:
        self._connection.execute(
            "update session set last_used_at = %s where token_digest = %s",
            (last_used_at, token_digest),
        )

    def remove(self, token_digest: str) -> None:
        self._connection.execute(
            "delete from session where token_digest = %s", (token_digest,)
        )
