from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.schemas.schemas import HealthResourceOut
from app.services import analytics

router = APIRouter()


@router.get("/health/resources", response_model=list[HealthResourceOut])
def health_resources(db: Session = Depends(get_db)):
    return analytics.health_overview(db)
