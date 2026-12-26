from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

from app.domain.deal import Outcome
from app.domain.fact import Fact, FactKind
from app.domain.permissions import Who

FACT = "kind, at, wanted_id, reply_id, deal_id, who, outcome, days_before_gig"


class PostgresFactRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def record(self, fact: Fact) -> None:
        # A deal is cancelled once: a second cancellation of it is not kept.
        self._connection.execute(
            f"insert into fact ({FACT}) values (%s, %s, %s, %s, %s, %s, %s, %s)"
            " on conflict (deal_id) where kind = 'deal_cancelled' do nothing",
            (
                fact.kind,
                fact.at,
                fact.wanted_id,
                fact.reply_id,
                fact.deal_id,
                fact.who,
                fact.outcome,
                fact.days_before_gig,
            ),
        )

    def recorded(self) -> list[Fact]:
        with self._connection.cursor(row_factory=class_row(_Row)) as cursor:
            rows = cursor.execute(f"select {FACT} from fact order by id").fetchall()
        return [row.to_fact() for row in rows]


class _Row:
    """A row of `fact`, with its words as the database keeps them."""

    def __init__(
        self,
        kind: str,
        at: Any,
        wanted_id: int,
        reply_id: int | None,
        deal_id: int | None,
        who: str | None,
        outcome: str | None,
        days_before_gig: int | None,
    ) -> None:
        self._fact = Fact(
            FactKind(kind),
            at=at,
            wanted_id=wanted_id,
            reply_id=reply_id,
            deal_id=deal_id,
            who=None if who is None else Who(who),
            outcome=None if outcome is None else Outcome(outcome),
            days_before_gig=days_before_gig,
        )

    def to_fact(self) -> Fact:
        return self._fact
