"""How the route tests compare the bodies, checked by `tools.route_bodies`."""

from typing import Any

from tools.route_bodies import Operation, offences, operations_of

STATUS = {"properties": {"status": {"type": "string"}}}


def openapi(**bodies: dict[str, Any]) -> dict[str, Any]:
    """An OpenAPI document where each operation, tagged `deal`, answers its body."""
    return {
        "paths": {
            f"/{name}": {
                "get": {
                    "operationId": name,
                    "tags": ["deal"],
                    "responses": {
                        "200": {"content": {"application/json": {"schema": body}}}
                    },
                }
            }
            for name, body in bodies.items()
        },
        "components": {"schemas": {"Status": STATUS}},
    }


def fields(count: int) -> dict[str, Any]:
    return {"properties": {f"field_{n}": {"type": "string"} for n in range(count)}}


def test_classifies_a_body_without_lists_and_with_8_fields_as_small() -> None:
    nested = {
        "properties": {
            "a": {"type": "string"},
            "b": {"$ref": "#/components/schemas/Status"},
        }
    }

    operations = operations_of(openapi(read_deal=fields(8), read_nested=nested))

    assert [operation.small for operation in operations] == [
        frozenset(f"field_{n}" for n in range(8)),
        frozenset({"a", "b"}),
    ]


def test_classifies_a_body_with_a_list_or_with_9_fields_as_large() -> None:
    listed = {"properties": {"actions": {"type": "array", "items": {"type": "string"}}}}
    nested = {"properties": {"a": fields(8)}}

    operations = operations_of(
        openapi(read_listed=listed, read_wide=fields(9), read_nested=nested)
    )

    assert [operation.small for operation in operations] == [None, None, None]


def test_fails_when_an_operation_has_no_test_file() -> None:
    operation = Operation("cancel_deal", "deal", None)

    found = offences([operation], {})

    assert found[0].startswith("tests/routes/deal/test_cancel_deal.py: no existe")


def test_fails_when_no_test_compares_a_small_body_whole() -> None:
    operation = Operation("read_health", "health", frozenset({"status", "version"}))
    source = (
        "def test_returns_200(client):\n"
        '    read = client.get("/health")\n'
        "\n"
        '    assert read.json() == {"status": "ok"}\n'
    )

    found = offences([operation], {operation.file: source})

    assert len(found) == 1
    assert "ninguna prueba del fichero lo compara entero" in found[0]


def test_passes_when_a_test_compares_a_small_body_whole() -> None:
    operation = Operation("read_health", "health", frozenset({"status"}))
    source = (
        "def test_returns_200(client):\n"
        '    read = client.get("/health").json()\n'
        "\n"
        '    assert read == {"status": "ok"}\n'
    )

    assert offences([operation], {operation.file: source}) == []


def test_fails_when_an_expected_body_has_more_than_8_values() -> None:
    operation = Operation("read_deal", "deal", None)
    source = (
        "def test_returns_200(client):\n"
        '    read = client.get("/deals/1")\n'
        "\n"
        '    assert read.json()["actions"] == ["a", "b", "c", "d", "e", "f", "g", "h", "i"]\n'
    )

    found = offences([operation], {operation.file: source})

    assert [offence.split(": ")[0] for offence in found] == [f"{operation.file}:4"]
