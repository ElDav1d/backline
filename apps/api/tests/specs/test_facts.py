"""The runner of the three queries of the facts. It reads two tables:

    specs/facts.csv         The facts of each scene: what happened and when.
    specs/fact_queries.csv  What each query must say of a scene: a row per
                            scene, query and measure.

This header fixes the door through which the runner will ask the code. Ticket
#81 builds it as written, without touching this file. Ticket #118 connects each
row to it. What this file checks today is the tables themselves.


The fact

    app/domain/fact.py

    class FactKind(StrEnum)

    @dataclass(frozen=True)
    class Fact:
        kind: FactKind
        at: datetime
        wanted_id: int
        reply_id: int | None = None
        deal_id: int | None = None
        who: Who | None = None
        outcome: Outcome | None = None
        days_before_gig: int | None = None

The values of `FactKind` are the cells of the column `kind`, and what each one
carries besides `kind`, `at` and `wanted_id` is:

    wanted_published  Nothing else.
    reply_received    `reply_id`.
    reply_chosen      `reply_id` and `deal_id`.
    deal_closed       `reply_id` and `deal_id`: accepted by both parties.
    deal_reconfirmed  `reply_id` and `deal_id`.
    deal_cancelled    `reply_id`, `deal_id` and `days_before_gig`. `who` is the
                      party that cancelled it, and is missing when nobody did:
                      it was never reconfirmed by its deadline. Then `at` is
                      the moment that deadline ended.
    outcome_marked    `reply_id`, `deal_id`, `who`, the party that marks, and
                      `outcome`, what it says of the other one.

`Who` is the one of `app/domain/permissions.py`, and only `organizer` and
`supplier` are written in a fact. `Outcome` is the one of `app/domain/deal.py`.

The cancellation that nobody did is recorded by the daily pass, `POST
/deadline-notices`, because no request cancels that deal: its state is worked
out on reading. It records it only once for each deal.

`days_before_gig` is how many days are left until the day of the gig, at the
venue, on the day the deal is cancelled: 0 on the day of the gig. It is never
negative: when the last day to reconfirm is the day of the gig, the deadline
ends the day after it, and that cancellation counts 0 days. Whoever records the
fact works it out, so that no query needs the gig sheet.


Where they are kept

In the table `fact`, with a column for each field of `Fact`, named as it, and
an `id`. It holds no name, phone nor email, because it has nowhere to: `kind`,
`who` and `outcome` are the only columns that can hold text, and the database
limits each one to its values. Their rows are in
`specs/public_page_decoys.csv`, whose runner fails if another column that can
hold text is added without a row of its own.

`wanted_id`, `reply_id` and `deal_id` are numbers and not references: a fact
stays when what it is about is erased.


How the facts are loaded

    app/adapters/postgres/fact_repository.py

    class PostgresFactRepository:
        def __init__(self, connection: Connection[Any]) -> None
        def record(self, fact: Fact) -> None

It is the adapter of the port `FactRepository`, of `app/application/ports.py`,
and `record` is the way the application records every fact too.

For each row of `specs/fact_queries.csv`, the runner starts from the table
`fact` empty and records with `record` the facts of its scene, the rows of
`specs/facts.csv` with that `scene`, in the order they are written. The columns
`wanted`, `reply` and `deal` are the three ids, and an empty cell is `None`.
`at` is written with its offset. The scene `empty` has no facts.


The three queries

    app/application/facts.py

    def wanted_replied(*, facts: FactRepository) -> WantedReplied
    def chosen_closed(*, facts: FactRepository) -> ChosenClosed
    def deals_kept(*, facts: FactRepository) -> DealsKept

Each one answers with a frozen dataclass of that module, over all the facts
recorded. Its fields are the cells of the column `measure` of the rows of its
query, and the runner compares the one of each row with its cell `expected`.

    WantedReplied  Of the wanted published, how many get a reply and how long
                   the first one takes (H17 and H20).

        published: int             The wanted published.
        replied: int               The ones with at least one reply.
        hours_to_first_reply: float | None
                                   From a wanted being published to its first
                                   reply, in hours: the median of the ones with
                                   a reply.

    ChosenClosed   Of the replies chosen, how many end in a closed deal (H22).

        chosen: int                The replies chosen at least once.
        closed: int                The ones of them with a closed deal.

    DealsKept      Of the closed deals, how many are fulfilled, how many are
                   cancelled, by whom and how long before the gig (H21).

        closed: int                The closed deals. Each one is in one and
                                   only one of the six that follow.
        cancelled_by_organizer: int
        cancelled_by_supplier: int
        cancelled_not_reconfirmed: int
                                   Cancelled, by who did it: a party, or nobody.
        failed: int                Not cancelled, and a party says the other
                                   one failed.
        fulfilled: int             Not cancelled, a party says the other one
                                   fulfilled and none says it failed.
        unmarked: int              Not cancelled and no outcome marked.
        days_before_gig_organizer: float | None
        days_before_gig_supplier: float | None
        days_before_gig_not_reconfirmed: float | None
                                   The median of `days_before_gig` of the deals
                                   cancelled by each.

Three facts do not count when the one they hang from is not recorded, as
happens with what was already there when the table `fact` arrived: the reply to
a wanted whose publication is not recorded, and the cancellation and the
outcome of a deal whose closing is not recorded. So no query says more replied
than published, nor more cancelled or marked than closed.

A median of an even number of values is the middle point of the two in the
centre. One of no values is `None`, and its cell `expected` is empty.
"""

from datetime import datetime

from tests.specs.tables import Row, rows

KINDS = {
    "wanted_published",
    "reply_received",
    "reply_chosen",
    "deal_closed",
    "deal_reconfirmed",
    "deal_cancelled",
    "outcome_marked",
}

# The measures of each query. The ones that are a median may have nothing to
# say: only their cell `expected` may be empty.
COUNTS = {
    "wanted_replied": {"published", "replied"},
    "chosen_closed": {"chosen", "closed"},
    "deals_kept": {
        "closed",
        "cancelled_by_organizer",
        "cancelled_by_supplier",
        "cancelled_not_reconfirmed",
        "failed",
        "fulfilled",
        "unmarked",
    },
}
MEDIANS = {
    "wanted_replied": {"hours_to_first_reply"},
    "chosen_closed": set[str](),
    "deals_kept": {
        "days_before_gig_organizer",
        "days_before_gig_supplier",
        "days_before_gig_not_reconfirmed",
    },
}

EMPTY = "empty"
PARTIES = {"organizer", "supplier"}
OUTCOMES = {"fulfilled", "failed"}


def is_number(cell: str) -> bool:
    try:
        float(cell)
    except ValueError:
        return False
    return True


def has_offset(cell: str) -> bool:
    try:
        return datetime.fromisoformat(cell).tzinfo is not None
    except ValueError:
        return False


def badly_written_fact(row: Row) -> str | None:
    """What does not fit in a fact, by what its kind carries."""
    kind = row["kind"]
    if not row["what"].strip():
        return "no dice qué pasó"
    if kind not in KINDS:
        return f"`{kind}` no es un hecho"
    if not has_offset(row["at"]):
        return "su fecha no lleva hora y desfase"
    if not row["wanted"].isdigit():
        return "no dice de qué «se busca» es"
    if row["reply"].isdigit() != (kind != "wanted_published"):
        return "lleva o le falta la respuesta"
    in_a_deal = kind not in {"wanted_published", "reply_received"}
    if row["deal"].isdigit() != in_a_deal:
        return "lleva o le falta el trato"
    if row["days_before_gig"].isdigit() != (kind == "deal_cancelled"):
        return "lleva o le falta la antelación"
    if (row["outcome"] in OUTCOMES) != (kind == "outcome_marked") or (
        row["outcome"] and row["outcome"] not in OUTCOMES
    ):
        return "lleva o le falta el resultado"
    if row["who"] and row["who"] not in PARTIES:
        return f"`{row['who']}` no es una parte del trato"
    if kind == "outcome_marked" and not row["who"]:
        return "no dice quién marca"
    if row["who"] and kind not in {"outcome_marked", "deal_cancelled"}:
        return "lleva quién sin ser una cancelación ni un resultado"
    return None


def badly_written_query(row: Row, scenes: set[str]) -> str | None:
    query, measure, expected = row["query"], row["measure"], row["expected"]
    if not row["why"].strip():
        return "no lleva porqué"
    if query not in COUNTS:
        return f"`{query}` no es una consulta"
    if row["scene"] != EMPTY and row["scene"] not in scenes:
        return f"la escena `{row['scene']}` no tiene hechos"
    if measure in COUNTS[query]:
        return None if expected.isdigit() else "espera algo que no es un recuento"
    if measure in MEDIANS[query]:
        return None if not expected or is_number(expected) else "no espera un número"
    return f"`{measure}` no es una medida de `{query}`"


def faults(facts: list[Row], queries: list[Row]) -> list[str]:
    scenes = {row["scene"] for row in facts}
    asked = {row["scene"] for row in queries}
    seen: dict[tuple[str, str, str], Row] = {}
    found = []
    for row in facts:
        fault = badly_written_fact(row)
        if fault:
            found.append(f"{row}: {fault}")
        elif row["scene"] == EMPTY:
            found.append(f"{row}: la escena `{EMPTY}` no lleva hechos")
        elif row["scene"] not in asked:
            found.append(f"{row}: ninguna consulta pregunta por su escena")
    for row in queries:
        case = (row["scene"], row["query"], row["measure"])
        fault = badly_written_query(row, scenes)
        if fault:
            found.append(f"{row}: {fault}")
        elif case in seen:
            found.append(f"{row}: repite el caso de {seen[case]}")
        else:
            seen[case] = row
    return found


def test_the_tables_are_well_written() -> None:
    found = faults(rows("facts.csv"), rows("fact_queries.csv"))

    assert found == [], "En las tablas de los hechos, " + "; ".join(found)


def test_every_measure_of_every_query_has_a_row() -> None:
    present = {(row["query"], row["measure"]) for row in rows("fact_queries.csv")}
    missing = [
        f"{query} y {measure}"
        for query in COUNTS
        for measure in sorted(COUNTS[query] | MEDIANS[query])
        if (query, measure) not in present
    ]

    assert missing == [], "Falta en specs/fact_queries.csv una fila para: " + ", ".join(
        missing
    )


def fact(line: int, kind: str, **cells: str) -> Row:
    blank = {
        "scene": "one",
        "kind": kind,
        "at": "2027-01-11T10:00+01:00",
        "wanted": "1",
        "reply": "",
        "deal": "",
        "who": "",
        "outcome": "",
        "days_before_gig": "",
        "what": "Pasa algo",
    }
    return Row("facts.csv", line, blank | cells)


def query(line: int, measure: str, expected: str, **cells: str) -> Row:
    blank = {
        "scene": "one",
        "query": "deals_kept",
        "measure": measure,
        "expected": expected,
        "why": "Porque sí",
    }
    return Row("fact_queries.csv", line, blank | cells)


def test_a_fact_that_does_not_fit_its_kind_is_badly_written() -> None:
    facts = [
        fact(2, "wanted_published"),
        fact(3, "wanted_closed"),
        fact(4, "reply_received"),
        fact(5, "deal_closed", reply="1"),
        fact(6, "deal_cancelled", reply="1", deal="1"),
        fact(7, "deal_cancelled", reply="1", deal="1", days_before_gig="2"),
        fact(8, "outcome_marked", reply="1", deal="1", outcome="fulfilled"),
        fact(9, "outcome_marked", reply="1", deal="1", who="anyone", outcome="failed"),
        fact(10, "deal_closed", reply="1", deal="1", who="organizer"),
        fact(11, "wanted_published", at="2027-01-11T10:00"),
        fact(12, "wanted_published", what=" "),
        fact(13, "wanted_published", scene="other"),
        fact(14, "wanted_published", scene="empty"),
    ]

    assert faults(facts, [query(2, "closed", "1")]) == [
        "facts.csv:3: `wanted_closed` no es un hecho",
        "facts.csv:4: lleva o le falta la respuesta",
        "facts.csv:5: lleva o le falta el trato",
        "facts.csv:6: lleva o le falta la antelación",
        "facts.csv:8: no dice quién marca",
        "facts.csv:9: `anyone` no es una parte del trato",
        "facts.csv:10: lleva quién sin ser una cancelación ni un resultado",
        "facts.csv:11: su fecha no lleva hora y desfase",
        "facts.csv:12: no dice qué pasó",
        "facts.csv:13: ninguna consulta pregunta por su escena",
        "facts.csv:14: la escena `empty` no lleva hechos",
    ]


def test_a_query_row_that_asks_what_is_not_there_is_badly_written() -> None:
    queries = [
        query(2, "closed", "1"),
        query(3, "closed", "2"),
        query(4, "closed", ""),
        query(5, "days_before_gig_supplier", ""),
        query(6, "days_before_gig_supplier", "pronto"),
        query(7, "chosen", "1"),
        query(8, "chosen", "1", query="replies"),
        query(9, "fulfilled", "1", scene="other"),
        query(10, "fulfilled", "0", scene="empty"),
        query(11, "failed", "0", why=""),
    ]

    assert faults([fact(2, "wanted_published")], queries) == [
        "fact_queries.csv:3: repite el caso de fact_queries.csv:2",
        "fact_queries.csv:4: espera algo que no es un recuento",
        "fact_queries.csv:6: no espera un número",
        "fact_queries.csv:7: `chosen` no es una medida de `deals_kept`",
        "fact_queries.csv:8: `replies` no es una consulta",
        "fact_queries.csv:9: la escena `other` no tiene hechos",
        "fact_queries.csv:11: no lleva porqué",
    ]
