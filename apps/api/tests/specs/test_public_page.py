"""The runner of what the public page shows. It reads two tables:

    specs/public_page.csv         What an answer to anyone may carry: a row per
                                  state of the page and field.
    specs/public_page_decoys.csv  Every column of the database that can hold
                                  text: whether it may come out, and the decoy
                                  it is loaded with if it never may.

This header fixes the door through which the runner will ask the code. Ticket
#67 builds it as written, without touching this file. Ticket #117 connects each
row to it. What this file checks today is the tables themselves, that no
column of the database is left without a row, and that a column said to take
one of a few values is limited to them by the database.


The public pages

Only one for now: the page of a wanted. The board of a city has no row yet: its
rows are written before ticket #71 starts.

The web paints the page with what these two routes answer to whoever asks
without a session, so what they do not answer cannot come out on it, nor on the
card that is seen when its link is shared:

    GET   /wanted/{wanted}
    POST  /wanted/{wanted}/replies

The states are the ones of its contract photo,
`contract-photo/wanted-public/wanted-public.md`.


What they answer while the wanted admits replies: `open`

2xx, with one JSON object. Its fields are cells of the column `field` of the
rows of `open`, and no other. A field whose value is `null` does not come out.

    id        The id of the wanted.
    piece     The piece it asks for.
    specs     Its specs.
    gig_date  The day of the gig.
    venue     The venue.
    city      The city.
    deadline  Until when it admits replies.
    actions   What whoever asks may do, as in every answer.

The answer is the same whether the wanted has no replies, has replies or has
one chosen: nothing in it tells which of the three, `actions` included. Nor
does it carry the plan B, nor how many replies there are.

`piece` and `specs` are the ones of the wanted, wherever they are kept. `city`
has no column yet: its row in `specs/public_page_decoys.csv` is written ahead,
for `gig_sheet.city`.


What they answer once it does not: `closed-deal`, `closed-expired` and
`closed-withdrawn`

403, with the body of every error and nothing else: `{"code": "…"}`. The code
says what happened, and it is all the page gets to say.

    closed-deal       wanted_closed_by_deal       Its deal was closed.
    closed-expired    wanted_expired              Its deadline passed without a
                                                  closed deal.
    closed-withdrawn  wanted_closed_by_organizer  Its organizer closed it
                                                  without a deal.

A wanted is in one case only, the first of these that holds: a closed deal,
closed by its organizer, the deadline passed. One closed by its organizer
stays `closed-withdrawn` when its deadline passes.


How the decoys are loaded

The runner saves a gig sheet with its lineup, a wanted in each of the cases
above, with replies and a deal where the case needs them, and someone signed
in. It saves them as any route test does: with `tests/builders.py`, the routes
and the clock.

Then, with SQL, it writes the decoy of each `private` row of
`specs/public_page_decoys.csv` into its column, in every row of its table. A
table with a `private` row and nothing saved in it fails. Where the column is
unique, each row takes the decoy followed by its number.

It asks the two routes for each wanted, without a session, and searches every
decoy in the headers of each answer and in every text of its body, once the
JSON is read: an escaped letter is still found. The search does not mind the
case of the letters nor the spaces, and a decoy that is only digits and spaces,
a phone, is searched by its digits alone, whatever is written between them. A
decoy that is found fails, and says its row.

What the tables cannot see: the piece, its specs and the venue are free text
of the organizer, who can write a name, a phone or a home address in them. No
row covers it. It is in the list of ticket #137.
"""

import psycopg

from tests.specs.tables import Row, rows

STATES = {"open", "closed-deal", "closed-expired", "closed-withdrawn"}

# What a column says it holds: what may come out on a public page, what never
# may and carries a decoy, or one of a few values the database fixes.
CONTENTS = {"public", "private", "closed_list"}

# The types that cannot hold a name, a phone or an email. A column of any other
# type needs its row.
NOT_TEXT = [
    "bigint",
    "integer",
    "smallint",
    "numeric",
    "real",
    "double precision",
    "boolean",
    "date",
    "interval",
    "time without time zone",
    "time with time zone",
    "timestamp without time zone",
    "timestamp with time zone",
]


def text_columns(database_url: str) -> list[tuple[str, str]]:
    with psycopg.connect(database_url) as connection:
        found = connection.execute(
            "select table_name, column_name from information_schema.columns"
            " where table_schema = 'public' and table_name <> 'alembic_version'"
            " and data_type <> all(%s)"
            " order by table_name, ordinal_position",
            [NOT_TEXT],
        ).fetchall()
    return [(table, column) for table, column in found]


def columns_without_a_row(
    columns: list[tuple[str, str]], decoys: list[Row]
) -> list[tuple[str, str]]:
    present = {(row["table"], row["column"]) for row in decoys}
    return [column for column in columns if column not in present]


def closed_lists(database_url: str) -> set[tuple[str, str]]:
    """The columns the database only lets take one of a few values."""
    with psycopg.connect(database_url) as connection:
        found = connection.execute(
            "select class.relname, attribute.attname"
            " from pg_constraint as rule"
            " join pg_class as class on class.oid = rule.conrelid"
            " join pg_namespace as namespace on namespace.oid = class.relnamespace"
            " join pg_attribute as attribute on attribute.attrelid = class.oid"
            " and attribute.attnum = any(rule.conkey)"
            " where rule.contype = 'c' and namespace.nspname = 'public'"
            " and pg_get_constraintdef(rule.oid) like %s",
            ["%= ANY (ARRAY[%"],
        ).fetchall()
    return {(table, column) for table, column in found}


def not_closed_lists(
    decoys: list[Row], closed: set[tuple[str, str]], columns: list[tuple[str, str]]
) -> list[str]:
    """A row written ahead, for a column the database does not have yet, is
    not judged until a migration adds it: `columns` are the ones it has."""
    return [
        str(row)
        for row in decoys
        if row["content"] == "closed_list"
        and (row["table"], row["column"]) in columns
        and (row["table"], row["column"]) not in closed
    ]


def badly_written(decoys: list[Row]) -> list[str]:
    """The rows whose cells do not fit what they say the column holds."""
    faults = []
    columns: dict[tuple[str, str], Row] = {}
    seen: dict[str, Row] = {}
    for row in decoys:
        column = (row["table"], row["column"])
        if column in columns:
            faults.append(f"{row}: repite la columna de {columns[column]}")
            continue
        columns[column] = row
        if not row["why"].strip():
            faults.append(f"{row}: no lleva porqué")
        if row["content"] not in CONTENTS:
            faults.append(f"{row}: `{row['content']}` no es un contenido")
        elif row["content"] != "private" and row["decoy"]:
            faults.append(f"{row}: lleva señuelo y no es `private`")
        elif row["content"] == "private" and not row["decoy"].strip():
            faults.append(f"{row}: es `private` y no lleva señuelo")
        elif row["decoy"] in seen:
            faults.append(f"{row}: repite el señuelo de {seen[row['decoy']]}")
        elif row["decoy"]:
            seen[row["decoy"]] = row
    return faults


def badly_written_page(page: list[Row]) -> list[str]:
    faults = [
        f"{row}: `{row['state']}` no es un estado de la página"
        for row in page
        if row["state"] not in STATES
    ]
    faults += [f"{row}: no lleva porqué" for row in page if not row["why"].strip()]
    faults += [
        f"el estado `{state}` no tiene ninguna fila"
        for state in sorted(STATES - {row["state"] for row in page})
    ]
    return faults


def test_every_column_that_can_hold_text_has_a_row(database_url: str) -> None:
    missing = columns_without_a_row(
        text_columns(database_url), rows("public_page_decoys.csv")
    )

    assert missing == [], (
        "Falta en specs/public_page_decoys.csv una fila para: "
        + ", ".join(f"{table}.{column}" for table, column in missing)
    )


def test_every_closed_list_is_one_in_the_database(database_url: str) -> None:
    free = not_closed_lists(
        rows("public_page_decoys.csv"),
        closed_lists(database_url),
        text_columns(database_url),
    )

    assert free == [], (
        "La base de datos no limita a unos valores fijos la columna de: "
        + ", ".join(free)
    )


def test_every_private_column_has_a_decoy_of_its_own() -> None:
    faults = badly_written(rows("public_page_decoys.csv"))

    assert faults == [], "En specs/public_page_decoys.csv, " + "; ".join(faults)


def test_every_state_of_the_page_has_its_rows() -> None:
    faults = badly_written_page(rows("public_page.csv"))

    assert faults == [], "En specs/public_page.csv, " + "; ".join(faults)


def test_a_column_without_a_row_is_missing() -> None:
    decoys = [
        Row("public_page_decoys.csv", 2, {"table": "reply", "column": "email"}),
    ]

    assert columns_without_a_row([("reply", "email"), ("reply", "phone")], decoys) == [
        ("reply", "phone")
    ]


def decoy_row(
    line: int, column: str, content: str, decoy: str, why: str = "Porque sí"
) -> Row:
    cells = {
        "table": "reply",
        "column": column,
        "content": content,
        "decoy": decoy,
        "why": why,
    }
    return Row("public_page_decoys.csv", line, cells)


def test_a_closed_list_the_database_does_not_limit_is_not_one() -> None:
    decoys = [
        decoy_row(2, "kind", "closed_list", ""),
        decoy_row(3, "name", "closed_list", ""),
        decoy_row(4, "email", "private", "a@example.test"),
        decoy_row(5, "ahead", "closed_list", ""),
    ]
    columns = [("reply", "kind"), ("reply", "name"), ("reply", "email")]

    assert not_closed_lists(decoys, {("reply", "kind")}, columns) == [
        "public_page_decoys.csv:3"
    ]


def test_a_row_that_does_not_fit_its_content_is_badly_written() -> None:
    decoys = [
        decoy_row(2, "phone", "private", "600 55 01 01"),
        decoy_row(3, "email", "private", ""),
        decoy_row(4, "piece", "public", "600 55 01 02"),
        decoy_row(5, "other_phone", "private", "600 55 01 01"),
        decoy_row(6, "name", "secret", ""),
        decoy_row(7, "kind", "closed_list", ""),
        decoy_row(8, "phone", "public", ""),
        decoy_row(9, "price", "public", "", why=" "),
    ]

    assert badly_written(decoys) == [
        "public_page_decoys.csv:3: es `private` y no lleva señuelo",
        "public_page_decoys.csv:4: lleva señuelo y no es `private`",
        "public_page_decoys.csv:5: repite el señuelo de public_page_decoys.csv:2",
        "public_page_decoys.csv:6: `secret` no es un contenido",
        "public_page_decoys.csv:8: repite la columna de public_page_decoys.csv:2",
        "public_page_decoys.csv:9: no lleva porqué",
    ]


def test_a_page_with_a_state_unknown_or_without_rows_is_badly_written() -> None:
    page = [
        Row("public_page.csv", 2, {"state": "open", "why": "Porque sí"}),
        Row("public_page.csv", 3, {"state": "closed", "why": "Porque sí"}),
        Row("public_page.csv", 4, {"state": "closed-deal", "why": ""}),
        Row("public_page.csv", 5, {"state": "closed-expired", "why": "Porque sí"}),
    ]

    assert badly_written_page(page) == [
        "public_page.csv:3: `closed` no es un estado de la página",
        "public_page.csv:4: no lleva porqué",
        "el estado `closed-withdrawn` no tiene ninguna fila",
    ]
