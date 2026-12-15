"""Classifies every migration by its statements, and fails if one that touches
data has no row in the specification of the migrations.

uv run python -m tools.migration_kinds

Creating a table, an index or an optional column, which may be null and has no
constraint nor default, is structure. Anything else touches data: changing or
deleting rows, dropping or renaming a column, changing a type, adding a
constraint to a table that already exists, or adding a column that puts a
value in the rows already there, with a default, a serial type or a value
computed from other columns. Only what a migration does on its way up counts.
docs/agents/testing/server/migrations-and-contract.md.
"""

import ast
import csv
import re
import sys
from pathlib import Path

API = Path(__file__).resolve().parent.parent
VERSIONS = API / "migrations" / "versions"
# The table of the migrations that touch data, and the column of its rows that
# names the migration by its revision, like `0004`.
SPECIFICATION = API.parent.parent / "specs" / "migrations.csv"
COLUMN = "migration"
GUIDE = "docs/agents/testing/server/migrations-and-contract.md"

CREATE_TABLE = re.compile(r"create table (?!.*\bas\s+(select|table|values)\b)")
CREATE_INDEX = re.compile(r"create (unique )?index ")
ADD_COLUMN = re.compile(
    r"alter table \S+ add (column )?(if not exists )?(?P<name>\S+) (?P<rest>.+)"
)
# A constraint added without `constraint`, like `add unique (b)`: what looks
# like the name of a new column is the start of the constraint.
ADD_CONSTRAINT = re.compile(r"(unique|check|primary|exclude|constraint|foreign)\b")
# What makes a new column more than optional: it is required, it brings a
# constraint onto a table that already exists, or it puts a value in the rows
# that are already there, with a default, a serial type or a value computed
# from other columns.
NOT_OPTIONAL = re.compile(
    r"\b(not null|primary key|unique|references|check|exclude)\b|\bgenerated\b"
    r"|\bdefault\b|\b(small|big)?serial[248]?\b"
)
STRUCTURE_OPERATIONS = {"create_table", "create_index"}


def statements(sql: str) -> list[str]:
    """Each statement, without comments, in lower case and on one line."""
    sql = re.sub(r"--[^\n]*", "", sql)
    sql = re.sub(r"/\*.*?\*/", "", sql, flags=re.DOTALL)
    return [
        " ".join(statement.lower().split())
        for statement in sql.split(";")
        if statement.strip()
    ]


def has_two_actions(statement: str) -> bool:
    """Whether a comma outside parentheses joins two actions."""
    depth = 0
    for character in statement:
        depth += {"(": 1, ")": -1}.get(character, 0)
        if character == "," and depth == 0:
            return True
    return False


def is_structure(statement: str) -> bool:
    if CREATE_TABLE.match(statement) or CREATE_INDEX.match(statement):
        return True
    added = ADD_COLUMN.fullmatch(statement)
    return bool(
        added
        and not has_two_actions(statement)
        and not ADD_CONSTRAINT.match(added["name"])
        and not NOT_OPTIONAL.search(added["rest"])
    )


def called(call: ast.Call) -> str:
    """`ForeignKey` in `sa.ForeignKey(…)` and in `ForeignKey(…)`."""
    if isinstance(call.func, ast.Attribute):
        return call.func.attr
    return call.func.id if isinstance(call.func, ast.Name) else ""


def is_optional(column: ast.expr) -> bool:
    """A `sa.Column(…)` that may be null and brings no constraint, default
    nor computed value."""
    if not isinstance(column, ast.Call):
        return False
    for keyword in column.keywords:
        if keyword.arg == "nullable" and not (
            isinstance(keyword.value, ast.Constant) and keyword.value.value is True
        ):
            return False
        if keyword.arg in ("primary_key", "unique") and not (
            isinstance(keyword.value, ast.Constant) and keyword.value.value is False
        ):
            return False
        if keyword.arg == "server_default" and not (
            isinstance(keyword.value, ast.Constant) and keyword.value.value is None
        ):
            return False
    return not any(
        isinstance(argument, ast.Call)
        and called(argument)
        in ("ForeignKey", "CheckConstraint", "Identity", "Computed")
        for argument in column.args
    )


def touches_data(upgrade: ast.FunctionDef) -> list[str]:
    """What, in a migration's way up, is not structure."""
    found: list[str] = []
    for node in upgrade.body:
        if isinstance(node, ast.Pass) or (
            isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant)
        ):
            continue
        call = node.value if isinstance(node, ast.Expr) else None
        if not (
            isinstance(call, ast.Call)
            and isinstance(call.func, ast.Attribute)
            and isinstance(call.func.value, ast.Name)
            and call.func.value.id == "op"
        ):
            found.append(ast.unparse(node).splitlines()[0])
            continue
        operation = call.func.attr
        if operation == "execute":
            sql = call.args[0] if call.args else None
            if not (isinstance(sql, ast.Constant) and isinstance(sql.value, str)):
                found.append(ast.unparse(call))
                continue
            found += [s for s in statements(sql.value) if not is_structure(s)]
        elif operation == "add_column":
            if len(call.args) < 2 or not is_optional(call.args[1]):
                found.append(ast.unparse(call))
        elif operation not in STRUCTURE_OPERATIONS:
            found.append(ast.unparse(call))
    return found


def revision_of(tree: ast.Module) -> str:
    for node in tree.body:
        if (
            isinstance(node, ast.Assign)
            and any(
                isinstance(target, ast.Name) and target.id == "revision"
                for target in node.targets
            )
            and isinstance(node.value, ast.Constant)
        ):
            return str(node.value.value)
    raise ValueError("a migration without `revision`")


def offences(path: str, source: str, specified: set[str]) -> list[str]:
    """What is wrong in the migration at `path`, given the revisions that have
    rows in the specification."""
    tree = ast.parse(source)
    upgrade = next(
        (
            node
            for node in tree.body
            if isinstance(node, ast.FunctionDef) and node.name == "upgrade"
        ),
        None,
    )
    if upgrade is None:
        return []
    found = touches_data(upgrade)
    revision = revision_of(tree)
    if not found or revision in specified:
        return []
    what = "; ".join(f"`{statement}`" for statement in found)
    return [
        (
            f"{path}: la migración {revision} toca datos ({what}), y no tiene su"
            f" fila en la especificación de migraciones, specs/{SPECIFICATION.name},"
            f" con `{revision}` en la columna `{COLUMN}`. Esa tabla no la escribe"
            " un agente: si no está, déjalo comentado en el ticket con"
            f" `agent-stuck`. {GUIDE}."
        )
    ]


def specified_revisions() -> set[str]:
    if not SPECIFICATION.exists():
        return set()
    with SPECIFICATION.open(newline="", encoding="utf-8") as file:
        return {row[COLUMN] for row in csv.DictReader(file) if row.get(COLUMN)}


def main() -> None:
    specified = specified_revisions()
    found: list[str] = []
    for file in sorted(VERSIONS.glob("*.py")):
        path = file.relative_to(API).as_posix()
        found += offences(path, file.read_text(), specified)
    if found:
        sys.exit("\n".join(found))


if __name__ == "__main__":
    main()
