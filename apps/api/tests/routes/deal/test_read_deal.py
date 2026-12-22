from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder
from tests.session import sign_in


def test_returns_the_deal_with_what_the_chosen_replier_may_do(
    client: TestClient, outbox: Outbox
) -> None:
    saved = DealBuilder().with_supplier("replier@example.test").save()
    sign_in(client, outbox, "replier@example.test")

    read = client.get(f"/deals/{saved.deal.id}")

    assert read.status_code == 200
    assert read.json() == {
        "id": saved.deal.id,
        "state": "chosen",
        "organizer_accepted_at": None,
        "supplier_accepted_at": None,
        "reconfirm_by": None,
        "actions": ["read_deal", "accept_deal", "decline_deal"],
    }
