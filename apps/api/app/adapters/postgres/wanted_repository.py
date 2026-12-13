from datetime import datetime
from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

from app.domain.wanted import Reply, Wanted

WANTED = "id, gig_sheet_id, piece_id, name, deadline, closed_at"


class PostgresWantedRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def add(
        self, *, gig_sheet_id: int, piece_id: int, name: str, deadline: datetime
    ) -> Wanted:
        with self._connection.cursor(row_factory=class_row(Wanted)) as cursor:
            added = cursor.execute(
                "insert into wanted (gig_sheet_id, piece_id, name, deadline)"
                f" values (%s, %s, %s, %s) returning {WANTED}",
                (gig_sheet_id, piece_id, name, deadline),
            ).fetchone()
        assert added is not None
        return added

    def find(self, wanted_id: int) -> Wanted | None:
        with self._connection.cursor(row_factory=class_row(Wanted)) as cursor:
            return cursor.execute(
                f"select {WANTED} from wanted where id = %s", (wanted_id,)
            ).fetchone()

    def lock(self, wanted_id: int) -> None:
        self._connection.execute(
            "select id from wanted where id = %s for update", (wanted_id,)
        )

    def set_name(self, wanted_id: int, name: str) -> None:
        self._connection.execute(
            "update wanted set name = %s where id = %s", (name, wanted_id)
        )

    def set_deadline(self, wanted_id: int, deadline: datetime) -> None:
        self._connection.execute(
            "update wanted set deadline = %s where id = %s", (deadline, wanted_id)
        )

    def close(self, wanted_id: int, closed_at: datetime) -> None:
        self._connection.execute(
            "update wanted set closed_at = %s where id = %s", (closed_at, wanted_id)
        )

    def add_reply(self, wanted_id: int, email: str) -> Reply:
        with self._connection.cursor(row_factory=class_row(Reply)) as cursor:
            added = cursor.execute(
                "insert into reply (wanted_id, email) values (%s, %s)"
                " returning id, wanted_id, email",
                (wanted_id, email),
            ).fetchone()
        assert added is not None
        return added

    def replies_of(self, wanted_id: int) -> list[Reply]:
        with self._connection.cursor(row_factory=class_row(Reply)) as cursor:
            return cursor.execute(
                "select id, wanted_id, email from reply where wanted_id = %s"
                " order by id",
                (wanted_id,),
            ).fetchall()
