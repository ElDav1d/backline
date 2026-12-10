from fastapi import FastAPI
from fastapi.routing import APIRoute

from app.adapters.http import health


def operation_id(route: APIRoute) -> str:
    # The operation in the contract is named as its function, and its tests
    # file after it: `read_health` is `routes/health/test_read_health.py`.
    return route.name


app = FastAPI(title="backline", generate_unique_id_function=operation_id)
app.include_router(health.router)
