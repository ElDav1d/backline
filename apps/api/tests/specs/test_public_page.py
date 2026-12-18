"""The runner of what the public page shows. It reads two tables:

    specs/public_page.csv         What an answer to anyone may carry: a row per
                                  state of the page and field.
    specs/public_page_decoys.csv  Every column of the database that can hold
                                  text: whether it may come out, and the decoy
                                  it is loaded with if it never may.

This header fixes the door through which the runner will ask the code. Ticket
#67 builds it as written, without touching this file. Ticket #117 connects each
row to it. What this file checks today is the tables themselves, and that no
column of the database is left without a row.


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

The answer is the same whether the wanted has no replies, has replies or has
one chosen: nothing in it tells which of the three. Nor does it carry the plan
B, nor how many replies there are.


What they answer once it does not: `closed-deal`, `closed-expired` and
`closed-withdrawn`

403, with the body of every error and nothing else: `{"code": "…"}`. The code
says what happened, and it is all the page gets to say.

    closed-deal       wanted_closed_by_deal       Its deal was closed.
    closed-expired    wanted_expired              Its deadline passed without a
                                                  closed deal.
    closed-withdrawn  wanted_closed_by_organizer  Its organizer closed it
                                                  without a deal.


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
decoy in the status, the headers and the body of each answer, whatever the
case of its letters and without its spaces. A decoy that is found fails, and
says its row.

What the table cannot see: the piece and its specs are free text of the
organizer, who can write a name or a phone in them. No row covers it. It is in
the list of ticket #137.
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


def badly_written(decoys: list[Row]) -> list[str]:
    """The rows whose decoy does not fit what they say the column holds."""
    faults = []
    seen: dict[str, Row] = {}
    for row in decoys:
        if row["content"] not in CONTENTS:
            faults.append(f"{row}: `{row['content']}` no es un contenido")
        elif row["content"] != "private" and row["decoy"]:
            faults.append(f"{row}: lleva señuelo y no es `private`")
        elif row["content"] == "private" and not row["decoy"]:
            faults.append(f"{row}: es `private` y no lleva señuelo")
        elif row["decoy"] in seen:
            faults.append(f"{row}: repite el señuelo de {seen[row['decoy']]}")
        elif row["decoy"]:
            seen[row["decoy"]] = row
    return faults


def test_every_column_that_can_hold_text_has_a_row(database_url: str) -> None:
    missing = columns_without_a_row(
        text_columns(database_url), rows("public_page_decoys.csv")
    )

    assert missing == [], (
        "Falta en specs/public_page_decoys.csv una fila para: "
        + ", ".join(f"{table}.{column}" for table, column in missing)
    )


def test_every_private_column_has_a_decoy_of_its_own() -> None:
    faults = badly_written(rows("public_page_decoys.csv"))

    assert faults == [], "En specs/public_page_decoys.csv, " + "; ".join(faults)


def test_every_row_of_the_page_is_of_one_of_its_states() -> None:
    unknown = [
        str(row) for row in rows("public_page.csv") if row["state"] not in STATES
    ]

    assert unknown == [], "No es un estado de la página pública: " + ", ".join(unknown)


def test_a_column_without_a_row_is_missing() -> None:
    decoys = [
        Row("public_page_decoys.csv", 2, {"table": "reply", "column": "email"}),
    ]

    assert columns_without_a_row([("reply", "email"), ("reply", "phone")], decoys) == [
        ("reply", "phone")
    ]


def decoy_row(line: int, content: str, decoy: str) -> Row:
    return Row("public_page_decoys.csv", line, {"content": content, "decoy": decoy})


def test_a_decoy_that_does_not_fit_its_content_is_badly_written() -> None:
    decoys = [
        decoy_row(2, "private", "600 55 01 01"),
        decoy_row(3, "private", ""),
        decoy_row(4, "public", "600 55 01 02"),
        decoy_row(5, "private", "600 55 01 01"),
        decoy_row(6, "secret", ""),
        decoy_row(7, "closed_list", ""),
    ]

    assert badly_written(decoys) == [
        "public_page_decoys.csv:3: es `private` y no lleva señuelo",
        "public_page_decoys.csv:4: lleva señuelo y no es `private`",
        "public_page_decoys.csv:5: repite el señuelo de public_page_decoys.csv:2",
        "public_page_decoys.csv:6: `secret` no es un contenido",
    ]
