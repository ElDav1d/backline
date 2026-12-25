from datetime import datetime
from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

from app.domain.sign_in import DealLink, SignInCode

COLUMNS = "id, email, code_digest, created_at, attempts, used_at"

# The two spaces of keys of the locks on counting codes.
ADDRESS_LOCKS = 1
ORIGIN_LOCKS = 2


class PostgresSignInCodeRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def add(
        self,
        *,
        email: str,
        origin: str,
        code_digest: str,
        link_digest: str,
        created_at: datetime,
    ) -> None:
        self._connection.execute(
            "insert into sign_in_code"
            " (email, origin, code_digest, link_digest, created_at)"
            " values (%s, %s, %s, %s, %s)",
            (email, origin, code_digest, link_digest, created_at),
        )

    def add_deal_link(
        self, *, email: str, deal_id: int, link_digest: str, created_at: datetime
    ) -> None:
        # Its code is never sent: the column asks for one.
        self._connection.execute(
            "insert into sign_in_code"
            " (email, origin, code_digest, link_digest, created_at, deal_id)"
            " values (%s, 'deal', %s, %s, %s, %s)",
            (email, link_digest, link_digest, created_at, deal_id),
        )

    def find_deal_link(self, link_digest: str) -> DealLink | None:
        with self._connection.cursor(row_factory=class_row(DealLink)) as cursor:
            return cursor.execute(
                "select email, deal_id from sign_in_code"
                " where link_digest = %s and deal_id is not null",
                (link_digest,),
            ).fetchone()

    def lock_counts(self, *, email: str, origin: str) -> None:
        # Always the address before the origin, so that two requests never
        # each hold the lock that the other is waiting for.
        for space, value in ((ADDRESS_LOCKS, email), (ORIGIN_LOCKS, origin)):
            self._connection.execute(
                "select pg_advisory_xact_lock(%s, hashtext(%s))", (space, value)
            )

    def count_for_address(self, email: str, since: datetime) -> int:
        return self._count("email", email, since)

    def count_from_origin(self, origin: str, since: datetime) -> int:
        return self._count("origin", origin, since)

    def forget_origins(self, asked_before: datetime) -> None:
        # The row of a deal's link holds no address as its origin.
        self._connection.execute(
            "update sign_in_code set origin = ''"
            " where created_at < %s and origin <> '' and deal_id is null",
            (asked_before,),
        )

    def count_failed_attempts(self, email: str, since: datetime) -> int:
        row = self._connection.execute(
            "select coalesce(sum(attempts), 0) from sign_in_code"
            " where email = %s and created_at > %s and deal_id is null",
            (email, since),
        ).fetchone()
        assert row is not None
        count: int = row[0]
        return count

    # Both lookups lock the row until the request ends, so that two attempts
    # at once cannot both find it unused or with attempts left.
    def latest_for(self, email: str) -> SignInCode | None:
        with self._connection.cursor(row_factory=class_row(SignInCode)) as cursor:
            return cursor.execute(
                f"select {COLUMNS} from sign_in_code where email = %s"
                " and deal_id is null order by created_at desc, id desc limit 1 for update",
                (email,),
            ).fetchone()

    def find_by_link(self, link_digest: str) -> SignInCode | None:
        with self._connection.cursor(row_factory=class_row(SignInCode)) as cursor:
            return cursor.execute(
                f"select {COLUMNS} from sign_in_code where link_digest = %s"
                " and deal_id is null for update",
                (link_digest,),
            ).fetchone()

    def record_attempt(self, code_id: int) -> None:
        self._connection.execute(
            "update sign_in_code set attempts = attempts + 1 where id = %s",
            (code_id,),
        )

    def mark_used(self, code_id: int, used_at: datetime) -> None:
        self._connection.execute(
            "update sign_in_code set used_at = %s where id = %s",
            (used_at, code_id),
        )

    def _count(self, column: str, value: str, since: datetime) -> int:
        row = self._connection.execute(
            f"select count(*) from sign_in_code where {column} = %s"
            " and created_at > %s and deal_id is null",
            (value, since),
        ).fetchone()
        assert row is not None
        count: int = row[0]
        return count
