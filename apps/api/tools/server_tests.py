"""Rejects a server test that breaks the rules of docs/agents/testing/server/.

uv run python -m tools.server_tests

What it rejects, and where:

- A test double outside the root conftest.py: `dependency_overrides`,
  `monkeypatch`, `unittest.mock` and `freeze_time`, also as a text in the tests,
  and `getfixturevalue`, which asks for a fixture by its text.
- A conftest.py outside the root of the tests.
- A test that imports a repository or the database driver. Only the module of
  builders imports them.
- A route test that calls a writing route of the stored contract and then
  neither reads over HTTP nor looks at the outbox.
- Two tests of one route file that are the same once their values are gone,
  and `parametrize` in a route test.
- A domain table that imports something that is not the domain, or that takes
  something from the common setup.
- In the tests and the builders, an email that does not end in
  `@example.test`, and a name, or the band of `with_band`, that is not a role
  of the glossary and a letter.
"""

import ast
import json
import os
import re
import sys
from collections.abc import Iterator
from pathlib import Path

API = Path(__file__).resolve().parent.parent
CONTRACT = API / "openapi.json"

# The runner of the specifications is written by David, not by an agent.
SKIPPED = ("tests/specs/",)
ROOT_CONFTEST = "tests/conftest.py"
BUILDERS = "tests/builders.py"
ROUTES = "tests/routes/"
DOMAIN = "tests/domain/"
GUIDE = "docs/agents/testing/server"

DOUBLES = {"dependency_overrides", "monkeypatch", "MonkeyPatch", "freeze_time"}
# A test asks for any fixture by its text with it, a double too.
ASKS_FOR_A_FIXTURE = "getfixturevalue"
DOUBLE_MODULES = ("unittest.mock", "mock", "freezegun")
DATABASE_MODULES = ("app.adapters.postgres", "psycopg")
WRITES = {"post", "put", "patch", "delete"}

# What a domain table may import besides the domain: pytest, for its table,
# and the standard library, for the values of its rows.
DOMAIN_MODULE = "app.domain"
ALSO_IN_A_DOMAIN_TABLE = {"pytest", "__future__", *sys.stdlib_module_names}

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
FAKE_EMAIL_DOMAIN = "@example.test"
# The roles of GLOSSARY.md, by their name in the code: Banda, Sala, Quien
# alquila and Quien organiza. A name is one of them and a capital letter.
FAKE_NAME = re.compile(r"(Band|Venue|Supplier|Organizer) [A-Z]")
# A piece is not someone's data, and in the code it is named by its kind: the
# pieces of GLOSSARY.md, «En el código».
PIECES = {"drum_kit", "cabinet", "amp_head", "combo"}


# A test function, written with `def` or with `async def`.
type Test = ast.FunctionDef | ast.AsyncFunctionDef


# A route of the contract: its method and its path, like `("post",
# "/deals/{deal_id}/cancellation")`.
type Route = tuple[str, str]


def routes_of(contract: dict[str, dict[str, dict[str, object]]]) -> set[Route]:
    return {
        (method, path)
        for path, methods in contract["paths"].items()
        for method in methods
    }


def offences(path: str, source: str, routes: set[Route]) -> list[str]:
    """What is wrong in the file at `path`, relative to the API's folder."""
    tree = ast.parse(source)
    found = doubles(path, tree)
    if path.startswith("tests/"):
        found += database_imports(path, tree) + fake_data(path, tree)
    if path.startswith(ROUTES) and is_test_module(path):
        found += reads_after_writing(path, tree, routes)
        found += same_but_values(path, tree)
        found += parametrized(path, tree)
    if path.startswith(DOMAIN):
        found += domain_table(path, tree)
    return found


def is_test_module(path: str) -> bool:
    return path.rsplit("/", 1)[-1].startswith("test_")


def tests_of(tree: ast.AST) -> list[Test]:
    return [
        node
        for node in ast.walk(tree)
        if isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef)
        and node.name.startswith("test_")
    ]


def imported_modules(tree: ast.AST) -> Iterator[tuple[str, int]]:
    """Every module an import brings, with its line. `from a import b` brings
    `a.b`, whether `b` is a module or a name of `a`."""
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                yield alias.name, node.lineno
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            for alias in node.names:
                yield f"{node.module}.{alias.name}", node.lineno


def is_within(module: str, packages: tuple[str, ...]) -> bool:
    return any(module == p or module.startswith(f"{p}.") for p in packages)


def doubles(path: str, tree: ast.AST) -> list[str]:
    if path == ROOT_CONFTEST:
        return []
    found: list[tuple[int, str]] = []
    for node in ast.walk(tree):
        name = None
        if isinstance(node, ast.Name):
            name = node.id
        elif isinstance(node, ast.Attribute):
            name = node.attr
        elif isinstance(node, ast.arg):
            name = node.arg
        elif isinstance(node, ast.alias):
            name = node.asname or node.name
        elif (
            isinstance(node, ast.Constant)
            and isinstance(node.value, str)
            and path.startswith("tests/")
        ):
            name = node.value
        if name in DOUBLES or name == ASKS_FOR_A_FIXTURE:
            found.append((getattr(node, "lineno", 1), name))
    for module, line in imported_modules(tree):
        if is_within(module, DOUBLE_MODULES):
            found.append((line, module))
    return [
        f"{path}:{line}: `{name}` fuera del conftest.py raíz. Solo el correo y el"
        " reloj tienen versión de prueba, y la da el conftest.py raíz."
        f" {GUIDE}/patterns/setup.md."
        for line, name in sorted(set(found))
    ]


def conftests(files: list[str]) -> list[str]:
    return [
        f"{path}: un conftest.py fuera de la raíz de las pruebas. Solo hay uno,"
        f" {ROOT_CONFTEST}: tus ayudas son funciones normales que la prueba"
        f" importa. {GUIDE}/patterns/setup.md."
        for path in files
        if path.rsplit("/", 1)[-1] == "conftest.py" and path != ROOT_CONFTEST
    ]


def database_imports(path: str, tree: ast.AST) -> list[str]:
    if path in (BUILDERS, ROOT_CONFTEST):
        return []
    return [
        f"{path}:{line}: importa `{module}`. Solo el módulo de constructores,"
        f" {BUILDERS}, importa un repositorio o el controlador de la base de"
        f" datos. {GUIDE}/patterns/builders.md."
        for module, line in sorted(set(imported_modules(tree)), key=lambda m: m[1])
        if is_within(module, DATABASE_MODULES)
    ]


# What an f-string leaves in a path where it puts a value.
ANY = "{}"


def path_in(node: ast.expr) -> str | None:
    """The path a client's call asks for, with `{}` where an f-string puts a
    value, or None if its argument is not a path nor an address."""
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        text = node.value
    elif isinstance(node, ast.JoinedStr):
        text = "".join(
            str(part.value) if isinstance(part, ast.Constant) else ANY
            for part in node.values
        )
    else:
        return None
    text = re.sub(r"^https?://[^/]+", "", text).split("?")[0]
    return text if text.startswith("/") else None


def is_route(method: str, path: str, routes: set[Route]) -> bool:
    asked = path.strip("/").split("/")
    return any(
        route_method == method
        and len(declared) == len(asked)
        and all(
            d == a or d.startswith("{") or ANY in a
            for d, a in zip(declared, asked, strict=True)
        )
        for route_method, route_path in routes
        for declared in [route_path.strip("/").split("/")]
    )


def http_calls(test: Test, methods: set[str]) -> list[ast.Call]:
    """The calls of a test to the API: a client's method with a path."""
    return [
        node
        for node in ast.walk(test)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Attribute)
        and node.func.attr in methods
        and bool(node.args)
        and path_in(node.args[0]) is not None
    ]


def position(node: ast.expr) -> tuple[int, int]:
    return node.lineno, node.col_offset


def reads_after_writing(path: str, tree: ast.AST, routes: set[Route]) -> list[str]:
    """A call to a method that the route does not take writes nothing."""
    found: list[str] = []
    for test in tests_of(tree):
        writes = [
            call
            for call in http_calls(test, WRITES)
            if isinstance(call.func, ast.Attribute)
            and is_route(call.func.attr, path_in(call.args[0]) or "", routes)
        ]
        if not writes:
            continue
        last = max(position(write) for write in writes)
        reads: list[ast.expr] = [*http_calls(test, {"get"})]
        reads += [
            node
            for node in ast.walk(test)
            if isinstance(node, ast.Attribute)
            and isinstance(node.value, ast.Name)
            and node.value.id == "outbox"
        ]
        if not any(position(read) > last for read in reads):
            found.append(
                f"{path}:{test.lineno}: `{test.name}` llama a una ruta de"
                " escritura y después no lee por HTTP ni mira la bandeja de"
                f" salida. Quien escribe, lee después. {GUIDE}/patterns/route-tests.md."
            )
    return found


class _ValuesGone(ast.NodeTransformer):
    def visit_Constant(self, node: ast.Constant) -> ast.Constant:
        return ast.Constant(value=None)


def without_values(test: Test) -> str:
    shape = _ValuesGone().visit(ast.parse(ast.unparse(test)).body[0])
    shape.name = ""
    return ast.dump(shape)


def same_but_values(path: str, tree: ast.AST) -> list[str]:
    found: list[str] = []
    seen: dict[str, Test] = {}
    for test in tests_of(tree):
        shape = without_values(test)
        if shape in seen:
            found.append(
                f"{path}:{test.lineno}: `{test.name}` es igual que"
                f" `{seen[shape].name}` salvo en los valores. Es una tabla"
                f" unitaria del dominio. {GUIDE}/domain-unit-tests.md."
            )
        else:
            seen[shape] = test
    return found


def parametrized(path: str, tree: ast.AST) -> list[str]:
    return [
        f"{path}:{node.lineno}: `parametrize` en una prueba de ruta. Unos casos"
        f" que solo cambian en los valores son una tabla unitaria del dominio."
        f" {GUIDE}/domain-unit-tests.md."
        for node in ast.walk(tree)
        if isinstance(node, ast.Attribute) and node.attr == "parametrize"
    ]


def table_columns(test: Test) -> set[str]:
    """The names its `parametrize` gives a test."""
    columns: set[str] = set()
    for decorator in test.decorator_list:
        if not (
            isinstance(decorator, ast.Call)
            and isinstance(decorator.func, ast.Attribute)
            and decorator.func.attr == "parametrize"
            and decorator.args
        ):
            continue
        names = decorator.args[0]
        if isinstance(names, ast.Constant) and isinstance(names.value, str):
            columns.update(name.strip() for name in names.value.split(","))
        elif isinstance(names, ast.Tuple | ast.List):
            columns.update(
                name.value
                for name in names.elts
                if isinstance(name, ast.Constant) and isinstance(name.value, str)
            )
    return columns


def domain_table(path: str, tree: ast.AST) -> list[str]:
    found = [
        f"{path}:{line}: importa `{module}`. Una tabla unitaria del dominio solo"
        f" importa del dominio. {GUIDE}/domain-unit-tests.md."
        for module, line in sorted(set(imported_modules(tree)), key=lambda m: m[1])
        if not is_within(module, (DOMAIN_MODULE,))
        and module.split(".")[0] not in ALSO_IN_A_DOMAIN_TABLE
    ]
    for test in tests_of(tree):
        columns = table_columns(test)
        found += [
            f"{path}:{test.lineno}: `{test.name}` recibe `{argument.arg}`, que no"
            " es una columna de su tabla. Una tabla unitaria del dominio no"
            f" recibe nada de la preparación común. {GUIDE}/domain-unit-tests.md."
            for argument in test.args.args + test.args.kwonlyargs
            if argument.arg not in columns
        ]
    return found


def docstrings(tree: ast.AST) -> set[int]:
    """The nodes that are a docstring, by their id."""
    holders = (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)
    return {
        id(node.body[0].value)
        for node in ast.walk(tree)
        if isinstance(node, holders)
        and node.body
        and isinstance(node.body[0], ast.Expr)
        and isinstance(node.body[0].value, ast.Constant)
    }


def named(tree: ast.AST) -> Iterator[tuple[ast.expr, bool]]:
    """The values of a `name` field and of a `with_name` method, which may
    also be a piece, and of a `with_band` method, which is only a band."""
    for node in ast.walk(tree):
        if isinstance(node, ast.Dict):
            for key, value in zip(node.keys, node.values, strict=True):
                if isinstance(key, ast.Constant) and key.value == "name":
                    yield value, True
        elif isinstance(node, ast.Call):
            for keyword in node.keywords:
                if keyword.arg == "name":
                    yield keyword.value, True
            if (
                isinstance(node.func, ast.Attribute)
                and node.func.attr in ("with_name", "with_band")
                and node.args
            ):
                yield node.args[0], node.func.attr == "with_name"


def fake_data(path: str, tree: ast.AST) -> list[str]:
    found: list[str] = []
    skipped = docstrings(tree)
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Constant)
            and isinstance(node.value, str)
            and id(node) not in skipped
        ):
            found += [
                f"{path}:{node.lineno}: `{email}` no termina en"
                f" `{FAKE_EMAIL_DOMAIN}`. Un correo de prueba es claramente"
                f" falso. {GUIDE}/patterns/builders.md."
                for email in EMAIL.findall(node.value)
                if not email.endswith(FAKE_EMAIL_DOMAIN)
            ]
    for value, may_be_a_piece in named(tree):
        if not (isinstance(value, ast.Constant) and isinstance(value.value, str)):
            continue
        name = value.value
        if not FAKE_NAME.fullmatch(name) and not (may_be_a_piece and name in PIECES):
            found.append(
                f"{path}:{value.lineno}: el nombre `{name}` no es un papel del"
                " glosario y una letra, como `Band A`, `Venue B` o `Supplier C`."
                f" {GUIDE}/patterns/builders.md."
            )
    return found


def python_files() -> list[str]:
    """Every Python file of the API, relative to its folder, but those of its
    tools' own folders, like the virtual environment."""
    files: list[str] = []
    for folder, subfolders, names in os.walk(API):
        subfolders[:] = sorted(
            name
            for name in subfolders
            if not name.startswith(".") and name not in ("__pycache__", "node_modules")
        )
        files += [
            (Path(folder) / name).relative_to(API).as_posix()
            for name in sorted(names)
            if name.endswith(".py")
        ]
    return files


def main() -> None:
    files = [path for path in python_files() if not path.startswith(SKIPPED)]
    routes = routes_of(json.loads(CONTRACT.read_text()))
    found = conftests(files)
    for path in files:
        found += offences(path, (API / path).read_text(), routes)
    if found:
        sys.exit("\n".join(found))


if __name__ == "__main__":
    main()
