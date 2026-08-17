from fastapi import APIRouter

from app.api.v1 import (
    ai,
    costs,
    dashboard,
    governance,
    health,
    health_resources,
    recommendations,
    reports,
    resources,
    security,
)

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(dashboard.router, tags=["dashboard"])
api_router.include_router(costs.router, tags=["costs"])
api_router.include_router(resources.router, tags=["resources"])
api_router.include_router(governance.router, tags=["governance"])
api_router.include_router(security.router, tags=["security"])
api_router.include_router(health_resources.router, tags=["health-resources"])
api_router.include_router(recommendations.router, tags=["recommendations"])
api_router.include_router(reports.router, tags=["reports"])
api_router.include_router(ai.router, tags=["ai"])
