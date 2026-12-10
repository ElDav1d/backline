from fastapi.testclient import TestClient


def test_returns_200_with_the_status_read_from_the_database(
    client: TestClient,
) -> None:
    read = client.get("/health")

    assert read.status_code == 200
    assert read.json() == {"status": "ok"}
