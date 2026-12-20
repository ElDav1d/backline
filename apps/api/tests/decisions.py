"""How a test has a band say what it decides about a piece, and checks that the
API took it."""

from fastapi.testclient import TestClient


def say(client: TestClient, link: str, piece: int, band: int, decision: str) -> None:
    said = client.put(
        f"/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
        json={
            "decision": decision,
            "declared_by": "Drummer A",
            "declared_role": "drums",
        },
    )
    assert said.status_code == 200
