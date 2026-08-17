from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.models import Report
from app.schemas.schemas import ReportOut
from app.services import analytics

router = APIRouter()


@router.get("/reports", response_model=list[ReportOut])
def list_reports(db: Session = Depends(get_db)):
    existing = db.query(Report).count()
    if existing == 0:
        # Generate the five standard reports on first request, from live analytics data.
        specs = [
            ("Monthly Cost Report", "cost", lambda: {
                "summary": analytics.cost_summary(db), "breakdown": analytics.cost_breakdown(db)}),
            ("Governance Report", "governance", lambda: analytics.governance_score(db)),
            ("Security Report", "security", lambda: analytics.security_summary(db)),
            ("Optimization Report", "optimization", lambda: {"savings_opportunity": analytics.dashboard_summary(db)["savings_opportunity"]}),
            ("Executive Cloud Report", "executive", lambda: analytics.dashboard_summary(db)),
        ]
        for name, rtype, data_fn in specs:
            db.add(Report(name=name, report_type=rtype, period="Monthly", data=data_fn(), is_demo=True))
        db.commit()
    return db.query(Report).order_by(Report.generated_at.desc()).all()
