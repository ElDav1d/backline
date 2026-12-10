from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.adapters.http.dependencies import get_health_repository
from app.application.health import check_health
from app.application.ports import HealthRepository

router = APIRouter(tags=["health"])


class HealthResponse(BaseModel):
    status: str


@router.get("/health")
def read_health(
    health_repository: Annotated[HealthRepository, Depends(get_health_repository)],
) -> HealthResponse:
    health = check_health(health_repository)
    return HealthResponse(status=health.status)
