from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.schemas.schemas import CostSummaryOut, CostTrendPoint, CostBreakdownItem
from app.services import analytics

router = APIRouter()


@router.get("/costs/summary", response_model=CostSummaryOut)
def costs_summary(db: Session = Depends(get_db)):
    return analytics.cost_summary(db)


@router.get("/costs/trends", response_model=list[CostTrendPoint])
def costs_trends(days: int = 30, db: Session = Depends(get_db)):
    return analytics.cost_trend(db, days=days)


@router.get("/costs/breakdown", response_model=list[CostBreakdownItem])
def costs_breakdown(db: Session = Depends(get_db)):
    return analytics.cost_breakdown(db)


@router.get("/costs/forecast")
def costs_forecast(db: Session = Depends(get_db)):
    summary = analytics.cost_summary(db)
    return {"forecast": summary["forecast"], "budget": summary["budget"],
            "budget_utilization_pct": summary["budget_utilization_pct"], "is_demo": True}
