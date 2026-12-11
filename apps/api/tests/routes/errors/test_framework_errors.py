"""The errors FastAPI raises on its own, before any route of ours runs, come
with the same body as ours."""

from fastapi.testclient import TestClient


def test_returns_404_with_its_code_when_the_route_does_not_exist(
    client: TestClient,
) -> None:
    read = client.get("/does-not-exist")

    assert read.status_code == 404
    assert read.json() == {"code": "not_found"}


def test_returns_405_with_its_code_when_the_route_does_not_take_the_method(
    client: TestClient,
) -> None:
    read = client.post("/health")

    assert read.status_code == 405
    assert read.json() == {"code": "method_not_allowed"}
