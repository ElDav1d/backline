from fastapi import FastAPI
from fastapi.routing import APIRoute

from app.adapters.http import deal, gig_sheet, health, session, sign_in, wanted
from app.adapters.http.errors import answer_errors_with_their_code


def operation_id(route: APIRoute) -> str:
    # The operation in the contract is named as its function, and its tests
    # file after it: `read_health` is `routes/health/test_read_health.py`.
    return route.name


app = FastAPI(title="backline", generate_unique_id_function=operation_id)
answer_errors_with_their_code(app)
app.include_router(health.router)
app.include_router(sign_in.router)
app.include_router(session.router)
app.include_router(gig_sheet.router)
app.include_router(wanted.router)
app.include_router(deal.router)
