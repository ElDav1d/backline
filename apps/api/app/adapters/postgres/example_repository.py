from typing import Any

from psycopg import Connection

EXAMPLES = "select id from gig_sheet where starts_with(link, %(prefix)s)"
WANTED = f"select id from wanted where gig_sheet_id in ({EXAMPLES})"
DEALS = f"select id from deal where wanted_id in ({WANTED})"
PIECES = f"select id from piece where gig_sheet_id in ({EXAMPLES})"


class PostgresExampleRepository:
    """The example gigs, told apart from any other by how their link starts."""

    def __init__(self, connection: Connection[Any], link_prefix: str) -> None:
        self._connection = connection
        self._link_prefix = link_prefix

    def remove(self) -> int:
        """Deletes the example gigs and everything that hangs from them, also
        what was replied and agreed during a demo, and says how many there
        were. The sessions stay: they belong to people, not to a gig."""
        for deletion in (
            f"delete from sign_in_code where deal_id in ({DEALS})",
            f"delete from deal where wanted_id in ({WANTED})",
            f"delete from reply where wanted_id in ({WANTED})",
            f"delete from wanted where gig_sheet_id in ({EXAMPLES})",
            f"delete from band_decision where piece_id in ({PIECES})",
            f"delete from piece where gig_sheet_id in ({EXAMPLES})",
            f"delete from band where gig_sheet_id in ({EXAMPLES})",
        ):
            self._connection.execute(deletion, {"prefix": self._link_prefix})
        return self._connection.execute(
            "delete from gig_sheet where starts_with(link, %(prefix)s)",
            {"prefix": self._link_prefix},
        ).rowcount
