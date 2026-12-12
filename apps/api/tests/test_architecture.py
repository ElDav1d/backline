"""The import rules between the server's zones, in `.importlinter`."""

import json
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

API = Path(__file__).resolve().parent.parent

PERMISSIVE = """[importlinter]
root_package = app

[importlinter:contract:anything]
name = Todo vale
type = forbidden
source_modules =
    app.domain
forbidden_modules =
    app.adapters
"""


def lint_imports_arguments() -> list[str]:
    """What `pnpm check:api` passes to `lint-imports`."""
    scripts = json.loads((API.parent.parent / "package.json").read_text())["scripts"]
    for step in scripts["check:api"].split("&&"):
        words = shlex.split(step)
        if words[:3] == ["uv", "run", "lint-imports"]:
            return words[3:]
    raise AssertionError("check:api does not run lint-imports")


def lint_imports_with(
    tmp_path: Path, module: str, source: str, setup_cfg: str | None = None
) -> str:
    """Runs the contracts as `pnpm check:api` does, on a copy of the code with
    one more module."""
    shutil.copytree(API / "app", tmp_path / "app")
    shutil.copy(API / ".importlinter", tmp_path / ".importlinter")
    (tmp_path / module).write_text(source)
    if setup_cfg is not None:
        (tmp_path / "setup.cfg").write_text(setup_cfg)
    checked = subprocess.run(
        [Path(sys.executable).parent / "lint-imports", *lint_imports_arguments()],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        check=False,
    )
    assert checked.returncode == 1, checked.stdout + checked.stderr
    return checked.stdout


def test_rejects_a_domain_that_imports_the_framework(tmp_path: Path) -> None:
    output = lint_imports_with(
        tmp_path, "app/domain/rule.py", "import fastapi  # noqa: F401\n"
    )

    assert "El dominio no conoce el framework ni la base de datos" in output
    assert "app.domain.rule -> fastapi" in output


def test_rejects_a_domain_that_imports_the_database_driver(tmp_path: Path) -> None:
    output = lint_imports_with(
        tmp_path, "app/domain/rule.py", "import psycopg  # noqa: F401\n"
    )

    assert "El dominio no conoce el framework ni la base de datos" in output
    assert "app.domain.rule -> psycopg" in output


def test_rejects_an_application_that_imports_an_adapter(tmp_path: Path) -> None:
    output = lint_imports_with(
        tmp_path,
        "app/application/use_case.py",
        "from app.adapters.clock import SystemClock  # noqa: F401\n",
    )

    assert "Quién importa a quién entre las tres zonas" in output
    assert "app.application is not allowed to import app.adapters" in output
    assert "app.application.use_case -> app.adapters.clock" in output


def test_keeps_its_rules_when_a_setup_cfg_brings_others(tmp_path: Path) -> None:
    output = lint_imports_with(
        tmp_path,
        "app/domain/rule.py",
        "import fastapi  # noqa: F401\n",
        setup_cfg=PERMISSIVE,
    )

    assert "El dominio no conoce el framework ni la base de datos" in output
    assert "app.domain.rule -> fastapi" in output


def test_rejects_an_application_that_imports_the_database_driver(
    tmp_path: Path,
) -> None:
    output = lint_imports_with(
        tmp_path, "app/application/use_case.py", "import psycopg  # noqa: F401\n"
    )

    assert "La aplicación solo conoce el dominio y los puertos" in output
    assert "app.application.use_case -> psycopg" in output


def test_rejects_a_domain_that_imports_any_dependency(tmp_path: Path) -> None:
    output = lint_imports_with(
        tmp_path, "app/domain/rule.py", "import pydantic_core  # noqa: F401\n"
    )

    assert "El dominio no conoce el framework ni la base de datos" in output
    assert "app.domain.rule -> pydantic_core" in output
