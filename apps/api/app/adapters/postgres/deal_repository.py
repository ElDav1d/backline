from datetime import datetime, time
from typing import Any

from psycopg import Connection
from psycopg.errors import UniqueViolation
from psycopg.rows import class_row

from app.application.ports import ChoiceConflict
from app.domain.deal import Deal, Marking

DEAL = (
    "deal.id, deal.wanted_id, deal.reply_id, reply.email as reply_author,"
    " deal.withdrawn_at, deal.organizer_accepted_at, deal.supplier_accepted_at,"
    " deal.reconfirm_by, deal.reconfirmed_at, deal.cancelled_at,"
    " deal.organizer_outcome, deal.supplier_outcome, deal.declined_at,"
    " deal.supplier_name, deal.supplier_phone, deal.delivery_time,"
    " deal.pickup_time, deal.reconfirmed_delivery_time,"
    " deal.reconfirmed_pickup_time, deal.organizer_outcome_at,"
    " deal.supplier_outcome_at, deal.organizer_outcome_reasons,"
    " deal.supplier_outcome_reasons, deal.organizer_outcome_note,"
    " deal.supplier_outcome_note,"
    " (select fact.who from fact where fact.deal_id = deal.id"
    " and fact.kind = 'deal_cancelled') as cancelled_by"
    " from deal join reply on reply.id = deal.reply_id"
)


class PostgresDealRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def add(self, wanted_id: int, reply_id: int) -> Deal:
        try:
            row = self._connection.execute(
                "insert into deal (wanted_id, reply_id) values (%s, %s) returning id",
                (wanted_id, reply_id),
            ).fetchone()
        except UniqueViolation as violation:
            # Only `deal_one_choice` can be violated here.
            raise ChoiceConflict from violation
        assert row is not None
        added = self.find(row[0])
        assert added is not None
        return added

    def find(self, deal_id: int) -> Deal | None:
        with self._connection.cursor(row_factory=class_row(Deal)) as cursor:
            return cursor.execute(
                f"select {DEAL} where deal.id = %s", (deal_id,)
            ).fetchone()

    def chosen_of(self, wanted_id: int) -> Deal | None:
        with self._connection.cursor(row_factory=class_row(Deal)) as cursor:
            return cursor.execute(
                f"select {DEAL} where deal.wanted_id = %s"
                " and deal.withdrawn_at is null",
                (wanted_id,),
            ).fetchone()

    def count_of(self, wanted_id: int) -> int:
        row = self._connection.execute(
            "select count(*) from deal where wanted_id = %s", (wanted_id,)
        ).fetchone()
        assert row is not None
        count: int = row[0]
        return count

    def declined_replies_of(self, wanted_id: int) -> list[int]:
        rows = self._connection.execute(
            "select reply_id from deal where wanted_id = %s"
            " and declined_at is not null",
            (wanted_id,),
        ).fetchall()
        return [row[0] for row in rows]

    def withdraw(self, deal_id: int, withdrawn_at: datetime) -> None:
        self._set(deal_id, "withdrawn_at", withdrawn_at)

    def decline(self, deal_id: int, declined_at: datetime) -> None:
        self._connection.execute(
            "update deal set declined_at = %s, withdrawn_at = %s where id = %s",
            (declined_at, declined_at, deal_id),
        )

    def accept_as_organizer(self, deal_id: int, accepted_at: datetime) -> None:
        self._connection.execute(
            "update deal set organizer_accepted_at"
            " = coalesce(organizer_accepted_at, %s) where id = %s",
            (accepted_at, deal_id),
        )

    def accept_as_supplier(
        self, deal_id: int, accepted_at: datetime, *, name: str, phone: str
    ) -> None:
        self._connection.execute(
            "update deal set supplier_accepted_at = %s, supplier_name = %s,"
            " supplier_phone = %s where id = %s and supplier_accepted_at is null",
            (accepted_at, name, phone, deal_id),
        )

    def set_final_times(
        self,
        deal_id: int,
        *,
        delivery: time,
        pickup: time,
        reconfirm_by: datetime | None,
    ) -> None:
        self._connection.execute(
            "update deal set delivery_time = %s, pickup_time = %s,"
            " reconfirm_by = coalesce(%s::timestamptz, reconfirm_by) where id = %s",
            (delivery, pickup, reconfirm_by, deal_id),
        )

    def reconfirm(self, deal_id: int, reconfirmed_at: datetime) -> None:
        self._connection.execute(
            "update deal set reconfirmed_at = %s,"
            " reconfirmed_delivery_time = delivery_time,"
            " reconfirmed_pickup_time = pickup_time where id = %s",
            (reconfirmed_at, deal_id),
        )

    def cancel(self, deal_id: int, cancelled_at: datetime) -> None:
        self._set(deal_id, "cancelled_at", cancelled_at)

    def unreconfirmed_not_recorded(self, now: datetime) -> list[Deal]:
        with self._connection.cursor(row_factory=class_row(Deal)) as cursor:
            return cursor.execute(
                f"select {DEAL} where deal.withdrawn_at is null"
                " and deal.organizer_accepted_at is not null"
                " and deal.supplier_accepted_at is not null"
                " and deal.cancelled_at is null and deal.reconfirmed_at is null"
                " and deal.reconfirm_by <= %s"
                " and not exists (select 1 from fact where fact.deal_id = deal.id"
                " and fact.kind = 'deal_cancelled')"
                " order by deal.id for update of deal skip locked",
                (now,),
            ).fetchall()

    def mark_outcome_as_organizer(
        self, deal_id: int, marking: Marking, marked_at: datetime
    ) -> None:
        self._mark(deal_id, "organizer", marking, marked_at)

    def mark_outcome_as_supplier(
        self, deal_id: int, marking: Marking, marked_at: datetime
    ) -> None:
        self._mark(deal_id, "supplier", marking, marked_at)

    def _mark(
        self, deal_id: int, party: str, marking: Marking, marked_at: datetime
    ) -> None:
        # `party` is one of the two words above, never what a person wrote.
        self._connection.execute(
            f"update deal set {party}_outcome = %s, {party}_outcome_at = %s,"
            f" {party}_outcome_reasons = %s, {party}_outcome_note = %s"
            " where id = %s",
            (
                marking.outcome,
                marked_at,
                [str(reason) for reason in marking.reasons] or None,
                marking.note,
                deal_id,
            ),
        )

    def _set(self, deal_id: int, column: str, value: object) -> None:
        self._connection.execute(
            f"update deal set {column} = %s where id = %s", (value, deal_id)
        )
