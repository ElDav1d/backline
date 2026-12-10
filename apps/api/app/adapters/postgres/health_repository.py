from psycopg import Connection


class PostgresHealthRepository:
    def __init__(self, connection: Connection) -> None:
        self._connection = connection

    def read_status(self) -> str:
        row = self._connection.execute("select 'ok'").fetchone()
        assert row is not None
        status: str = row[0]
        return status
