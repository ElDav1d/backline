"""The runner of the permissions matrix. Who and what are the ones its rows
name: whoever appears in a row needs a row for every action that appears in
another."""

from tests.specs.tables import Row, rows


def missing_combinations(matrix: list[Row]) -> list[tuple[str, str]]:
    who = sorted({row["who"] for row in matrix})
    actions = sorted({row["action"] for row in matrix})
    present = {(row["who"], row["action"]) for row in matrix}
    return [(w, a) for w in who for a in actions if (w, a) not in present]


def test_every_who_has_a_row_for_every_action() -> None:
    missing = missing_combinations(rows("permissions.csv"))

    assert missing == [], "Falta en specs/permissions.csv una fila para: " + ", ".join(
        f"{who} y {action}" for who, action in missing
    )


def test_a_combination_of_who_and_action_without_a_row_is_missing() -> None:
    matrix = [
        Row("permissions.csv", 2, {"who": "organizer", "action": "edit"}),
        Row("permissions.csv", 3, {"who": "anyone", "action": "read"}),
        Row("permissions.csv", 4, {"who": "organizer", "action": "read"}),
    ]

    assert missing_combinations(matrix) == [("anyone", "edit")]
