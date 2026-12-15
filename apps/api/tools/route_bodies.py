"""Pairs every operation of the stored contract with its test file, and checks
how the file compares the bodies.

uv run python -m tools.route_bodies

An operation is small when the body it answers on success has no list and at
most 8 fields, nested ones included; otherwise it is large. Its tests are in
`tests/routes/<tag>/test_<operation>.py`. This fails if an operation has no
file, if the file of a small one has no test that compares the whole body, or
if a body written by hand in a route test has more than 8 values.
docs/agents/testing/server/style-rules.md.
"""

import ast
import json
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any

API = Path(__file__).resolve().parent.parent
CONTRACT = API / "openapi.json"
ROUTES = "tests/routes/"
MOST = 8
GUIDE = "docs/agents/testing/server/style-rules.md"

type Schema = dict[str, Any]


@dataclass(frozen=True)
class Operation:
    name: str
    tag: str
    # The top-level fields of a small body, or None if it is large. An
    # operation that answers no body has none.
    small: frozenset[str] | None

    @property
    def file(self) -> str:
        return f"{ROUTES}{self.tag}/test_{self.name}.py"


class Large(Exception):
    """The body has a list, or a field whose names are not known."""


def resolved(schema: Schema, contract: Schema) -> Schema:
    while "$ref" in schema:
        name = schema["$ref"].removeprefix("#/components/schemas/")
        schema = contract["components"]["schemas"][name]
    return schema


def fields(schema: Schema, contract: Schema) -> list[str]:
    """Every field of a body, nested ones included, as `a`, `a.b`…"""
    schema = resolved(schema, contract)
    if schema.get("type") == "array" or "additionalProperties" in schema:
        raise Large
    counted: list[str] = []
    for choice in schema.get("anyOf", []) + schema.get("oneOf", []):
        counted += fields(choice, contract)
    for part in schema.get("allOf", []):
        counted += fields(part, contract)
    for name, field in schema.get("properties", {}).items():
        counted += [name, *(f"{name}.{inner}" for inner in fields(field, contract))]
    return counted


def body_of(operation: Schema) -> Schema | None:
    """The schema of what an operation answers on success, if it answers JSON."""
    for status, answer in operation["responses"].items():
        if status.startswith("2"):
            body = answer.get("content", {}).get("application/json", {})
            if "schema" in body:
                schema: Schema = body["schema"]
                return schema
    return None


def operations_of(contract: Schema) -> list[Operation]:
    operations: list[Operation] = []
    for methods in contract["paths"].values():
        for operation in methods.values():
            body = body_of(operation)
            small: frozenset[str] | None = frozenset()
            if body is not None:
                try:
                    counted = fields(body, contract)
                    if len(counted) <= MOST:
                        top = resolved(body, contract).get("properties", {})
                        small = frozenset(top)
                    else:
                        small = None
                except Large:
                    small = None
            operations.append(
                Operation(operation["operationId"], operation["tags"][0], small)
            )
    return operations


def is_body(node: ast.expr, bodies: set[str]) -> bool:
    """`answer.json()`, or a name that holds it."""
    if isinstance(node, ast.Name):
        return node.id in bodies
    return (
        isinstance(node, ast.Call)
        and isinstance(node.func, ast.Attribute)
        and node.func.attr == "json"
        and not node.args
    )


def is_in_body(node: ast.expr, bodies: set[str]) -> bool:
    """A body or a part of it: `answer.json()["pieces"]`."""
    while isinstance(node, ast.Subscript):
        node = node.value
    return is_body(node, bodies)


def comparisons(tree: ast.AST) -> list[tuple[ast.expr, ast.expr, set[str]]]:
    """Every `==` of an `assert` in a function, with the names of the function
    that hold a body."""
    found: list[tuple[ast.expr, ast.expr, set[str]]] = []
    for function in ast.walk(tree):
        if not isinstance(function, ast.FunctionDef):
            continue
        bodies = {
            target.id
            for node in ast.walk(function)
            if isinstance(node, ast.Assign) and is_body(node.value, set())
            for target in node.targets
            if isinstance(target, ast.Name)
        }
        for node in ast.walk(function):
            if not isinstance(node, ast.Assert) or not isinstance(
                node.test, ast.Compare
            ):
                continue
            left = node.test.left
            for operator, right in zip(
                node.test.ops, node.test.comparators, strict=True
            ):
                if isinstance(operator, ast.Eq):
                    found += [(left, right, bodies), (right, left, bodies)]
                left = right
    return found


def values_in(node: ast.expr) -> int:
    if isinstance(node, ast.Dict):
        return sum(values_in(value) for value in node.values)
    if isinstance(node, ast.List | ast.Tuple | ast.Set):
        return sum(values_in(element) for element in node.elts)
    return 1


def keys_of(node: ast.Dict) -> frozenset[str] | None:
    """The keys of a dict written by hand, if they are all written."""
    keys = [
        key.value
        for key in node.keys
        if isinstance(key, ast.Constant) and isinstance(key.value, str)
    ]
    return frozenset(keys) if len(keys) == len(node.keys) else None


def compares_whole(tree: ast.AST, small: frozenset[str]) -> bool:
    return any(
        isinstance(expected, ast.Dict)
        and is_body(actual, bodies)
        and keys_of(expected) == small
        for expected, actual, bodies in comparisons(tree)
    )


def too_many_values(path: str, tree: ast.AST) -> list[str]:
    return [
        f"{path}:{expected.lineno}: un cuerpo esperado de {values_in(expected)}"
        f" valores. Escrito a mano, no pasa de {MOST}: en una respuesta grande se"
        f" comparan los campos por su nombre. {GUIDE}."
        for expected, actual, bodies in comparisons(tree)
        if isinstance(expected, ast.Dict | ast.List | ast.Tuple | ast.Set)
        and is_in_body(actual, bodies)
        and values_in(expected) > MOST
    ]


def offences(operations: list[Operation], tests: dict[str, str]) -> list[str]:
    """What is wrong, given the operations and the source of each route test
    file, by its path relative to the API's folder."""
    found: list[str] = []
    for operation in operations:
        source = tests.get(operation.file)
        if source is None:
            found.append(
                f"{operation.file}: no existe, y es el fichero de pruebas de"
                f" `{operation.name}`, etiquetada `{operation.tag}` en el"
                f" contrato. {GUIDE}."
            )
        elif operation.small and not compares_whole(ast.parse(source), operation.small):
            found.append(
                f"{operation.file}: `{operation.name}` responde un cuerpo pequeño,"
                " y ninguna prueba del fichero lo compara entero, con todos sus"
                f" campos: {', '.join(sorted(operation.small))}. {GUIDE}."
            )
    for path, source in sorted(tests.items()):
        found += too_many_values(path, ast.parse(source))
    return found


def main() -> None:
    operations = operations_of(json.loads(CONTRACT.read_text()))
    tests = {
        file.relative_to(API).as_posix(): file.read_text()
        for file in sorted((API / ROUTES).rglob("test_*.py"))
    }
    found = offences(operations, tests)
    if found:
        sys.exit("\n".join(found))


if __name__ == "__main__":
    main()
