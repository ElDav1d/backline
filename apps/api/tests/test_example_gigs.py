"""The example gigs, loaded and removed by `tools.example_gigs`, as whoever
opens the product sees them."""

from fastapi.testclient import TestClient

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from tests.builders import GigSheetBuilder, address_of_deal_link
from tests.session import sign_in, token_in
from tools.example_gigs import load, remove

ORGANIZER = "organizer@example.test"
SUPPLIER = "supplier@example.test"


def listed(client: TestClient) -> list[dict[str, object]]:
    upcoming: list[dict[str, object]] = client.get("/gig-sheets").json()["upcoming"]
    return upcoming


def test_loads_three_dates_in_a_row_marked_as_an_example(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    load(database_url, "Organizer@example.test", clock)

    sign_in(client, outbox, ORGANIZER)
    gigs = listed(client)
    assert [gig["gig_date"] for gig in gigs] == [
        "2030-01-25",
        "2030-01-26",
        "2030-01-27",
    ]
    assert [(gig["resolved"], gig["pieces"]) for gig in gigs] == [
        (2, 2),
        (3, 3),
        (1, 2),
    ]
    assert all("(ejemplo)" in str(gig["venue"]) for gig in gigs)


def test_the_cabinet_of_the_script_travels_and_can_be_asked_for(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    link = load(database_url, ORGANIZER, clock)[1]

    sign_in(client, outbox, ORGANIZER)
    cabinet = client.get(f"/gig-sheets/{link}").json()["pieces"][2]
    assert cabinet["provided_by"] is None
    assert [said["decision"] for said in cabinet["decisions"]] == ["brings_own"]
    assert "publish_wanted" in cabinet["actions"]


def test_the_last_date_has_its_wanted_open_to_anyone(
    client: TestClient, clock: FixedClock, database_url: str
) -> None:
    link = load(database_url, ORGANIZER, clock)[2]

    wanted = client.get(f"/gig-sheets/{link}").json()["pieces"][1]["wanted"]
    page = client.get(f"/wanted/{wanted['id']}")
    assert wanted["state"] == "open"
    assert page.status_code == 200
    assert page.json()["actions"] == ["read_wanted", "reply"]


def test_loading_again_leaves_only_the_new_ones(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    before = load(database_url, ORGANIZER, clock)
    clock.advance(days=30)

    after = load(database_url, ORGANIZER, clock)

    sign_in(client, outbox, ORGANIZER)
    assert [gig["link"] for gig in listed(client)] == after
    assert client.get("/gig-sheets").json()["past"] == []
    assert client.get(f"/gig-sheets/{before[0]}").status_code == 404


def test_removes_them_with_what_was_replied_and_agreed_and_nothing_else(
    client: TestClient, outbox: Outbox, clock: FixedClock, database_url: str
) -> None:
    other = GigSheetBuilder().organized_by(ORGANIZER).save().gig_sheet.link
    link = load(database_url, ORGANIZER, clock)[2]
    sign_in(client, outbox, ORGANIZER)
    wanted = client.get(f"/gig-sheets/{link}").json()["pieces"][1]["wanted"]["id"]
    client.post(
        f"/wanted/{wanted}/replies",
        json={
            "email": SUPPLIER,
            "piece": "Combo",
            "specs": "2x12",
            "price": 40,
            "vouched": False,
        },
    )
    replies = f"/gig-sheets/{link}/wanted/{wanted}/replies"
    reply = client.get(replies).json()["replies"][0]["id"]
    client.put(f"/gig-sheets/{link}/wanted/{wanted}/choice", json={"reply": reply})
    deal_link = token_in(outbox.last_to(SUPPLIER).body)
    assert address_of_deal_link(deal_link) == SUPPLIER

    removed = remove(database_url)

    assert removed == 3
    assert [gig["link"] for gig in listed(client)] == [other]
    assert client.get(f"/wanted/{wanted}").status_code == 404
    assert address_of_deal_link(deal_link) is None
