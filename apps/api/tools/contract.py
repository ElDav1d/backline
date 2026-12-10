"""The stored OpenAPI contract, regenerated from the code and never by hand.

uv run python -m tools.contract          regenerates openapi.json
uv run python -m tools.contract --check  fails if it is out of date
"""

import json
import sys
from pathlib import Path

from app.main import app

CONTRACT = Path(__file__).resolve().parent.parent / "openapi.json"


def generated() -> str:
    return json.dumps(app.openapi(), indent=2, sort_keys=True) + "\n"


def main() -> None:
    if "--check" not in sys.argv[1:]:
        CONTRACT.write_text(generated())
        return
    if not CONTRACT.exists() or CONTRACT.read_text() != generated():
        sys.exit(
            "openapi.json no coincide con el contrato que genera el código. "
            "Regenéralo con `pnpm contract:api`."
        )


if __name__ == "__main__":
    main()
