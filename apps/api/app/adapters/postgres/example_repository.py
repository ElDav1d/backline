from typing import Any

from psycopg import Connection

from app.adapters.postgres.erasure_repository import PostgresErasureRepository


class PostgresExampleRepository:
    """The example gigs, told apart from any other by how their link starts."""

    def __init__(self, connection: Connection[Any], link_prefix: str) -> None:
        self._connection = connection
        self._link_prefix = link_prefix

    def remove(self) -> int:
        """Deletes the example gigs and everything that hangs from them, also
        what was replied and agreed during a demo, and says how many there
        were. The sessions stay: they belong to people, not to a gig."""
        rows = self._connection.execute(
            "select id from gig_sheet where starts_with(link, %s)",
            (self._link_prefix,),
        ).fetchall()
        erased = PostgresErasureRepository(self._connection).erase_gig_sheets(
            [row[0] for row in rows]
        )
        return erased["gig_sheet"]
