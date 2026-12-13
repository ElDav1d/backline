from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder
from tests.session import sign_in


def test_cancels_the_deal(client: TestClient, outbox: Outbox) -> None:
    saved = (
        DealBuilder().with_supplier("supplier@example.test").accepted_by_both().save()
    )
    sign_in(client, outbox, "supplier@example.test")

    cancelled = client.post(f"/deals/{saved.deal.id}/cancellation")

    assert cancelled.status_code == 200
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["state"] == "cancelled"
    assert read["actions"] == ["read_deal"]
