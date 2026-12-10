from app.application.ports import HealthRepository
from app.domain.health import Health


def check_health(health_repository: HealthRepository) -> Health:
    return Health(status=health_repository.read_status())
