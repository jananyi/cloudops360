from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.models import Recommendation
from app.schemas.schemas import RecommendationOut

router = APIRouter()


@router.get("/recommendations", response_model=list[RecommendationOut])
def recommendations(category: str | None = None, db: Session = Depends(get_db)):
    q = db.query(Recommendation)
    if category:
        q = q.filter(Recommendation.category == category)
    return q.order_by(Recommendation.estimated_savings.desc()).all()
