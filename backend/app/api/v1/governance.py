from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.models import GovernanceFinding
from app.schemas.schemas import GovernanceFindingOut, GovernanceScoreOut
from app.services import analytics

router = APIRouter()


@router.get("/governance/score", response_model=GovernanceScoreOut)
def governance_score(db: Session = Depends(get_db)):
    return analytics.governance_score(db)


@router.get("/governance/findings", response_model=list[GovernanceFindingOut])
def governance_findings(db: Session = Depends(get_db)):
    return db.query(GovernanceFinding).all()
