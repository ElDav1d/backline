"""The runner of the example table: what each route answers."""

import pytest
from fastapi.testclient import TestClient

from tests.specs.tables import Row, rows


@pytest.mark.parametrize("row", rows("example.csv"), ids=str)
def test_row(client: TestClient, row: Row) -> None:
    response = client.get(row["path"])

    assert response.status_code == int(row["status"]), row.unmet()
