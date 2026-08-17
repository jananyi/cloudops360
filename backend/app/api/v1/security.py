from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.models import SecurityFinding
from app.schemas.schemas import SecurityFindingOut, SecuritySummaryOut
from app.services import analytics

router = APIRouter()


@router.get("/security/summary", response_model=SecuritySummaryOut)
def security_summary(db: Session = Depends(get_db)):
    return analytics.security_summary(db)


@router.get("/security/findings", response_model=list[SecurityFindingOut])
def security_findings(db: Session = Depends(get_db)):
    return db.query(SecurityFinding).all()
