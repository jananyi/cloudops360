import datetime as dt

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.models import CostSnapshot, GovernanceFinding, HealthSnapshot, Resource, RuleStatus, Severity


def _month_bounds(ref: dt.date, months_back: int = 0):
    year = ref.year
    month = ref.month - months_back
    while month <= 0:
        month += 12
        year -= 1
    start = dt.date(year, month, 1)
    if month == 12:
        end = dt.date(year + 1, 1, 1)
    else:
        end = dt.date(year, month + 1, 1)
    return start, end


def cost_summary(db: Session) -> dict:
    today = dt.date.today()
    cur_start, cur_end = _month_bounds(today, 0)
    prev_start, prev_end = _month_bounds(today, 1)

    current = db.query(func.coalesce(func.sum(CostSnapshot.amount), 0.0)).filter(
        CostSnapshot.date >= cur_start, CostSnapshot.date < cur_end
    ).scalar()
    previous = db.query(func.coalesce(func.sum(CostSnapshot.amount), 0.0)).filter(
        CostSnapshot.date >= prev_start, CostSnapshot.date < prev_end
    ).scalar()

    days_elapsed = max((today - cur_start).days + 1, 1)
    days_in_month = (cur_end - cur_start).days
    run_rate = current / days_elapsed
    forecast = round(run_rate * days_in_month, 2)

    budget = 1500.0
    mom_change = round(((current - previous) / previous) * 100, 1) if previous else 0.0

    return {
        "current_month": round(current, 2),
        "previous_month": round(previous, 2),
        "mom_change_pct": mom_change,
        "forecast": forecast,
        "budget": budget,
        "budget_utilization_pct": round((current / budget) * 100, 1),
        "is_demo": True,
    }


def cost_trend(db: Session, days: int = 30) -> list[dict]:
    start = dt.date.today() - dt.timedelta(days=days)
    rows = (
        db.query(CostSnapshot.date, func.sum(CostSnapshot.amount).label("amount"))
        .filter(CostSnapshot.date >= start)
        .group_by(CostSnapshot.date)
        .order_by(CostSnapshot.date)
        .all()
    )
    return [{"date": r.date, "amount": round(r.amount, 2)} for r in rows]


def cost_breakdown(db: Session) -> list[dict]:
    today = dt.date.today()
    cur_start, cur_end = _month_bounds(today, 0)
    rows = (
        db.query(CostSnapshot.service, func.sum(CostSnapshot.amount).label("amount"))
        .filter(CostSnapshot.date >= cur_start, CostSnapshot.date < cur_end)
        .group_by(CostSnapshot.service)
        .all()
    )
    total = sum(r.amount for r in rows) or 1.0
    return [
        {"service": r.service, "amount": round(r.amount, 2), "pct_of_total": round((r.amount / total) * 100, 1)}
        for r in sorted(rows, key=lambda r: -r.amount)
    ]


def governance_score(db: Session) -> dict:
    findings = db.query(GovernanceFinding).all()
    by_cat: dict[str, list[GovernanceFinding]] = {}
    for f in findings:
        by_cat.setdefault(f.category, []).append(f)

    def score_for(items: list[GovernanceFinding]) -> int:
        if not items:
            return 100
        penalty = {RuleStatus.PASS: 0, RuleStatus.WARNING: 6, RuleStatus.FAIL: 15}
        sev_mult = {Severity.LOW: 1, Severity.MEDIUM: 1.4, Severity.HIGH: 2, Severity.CRITICAL: 3}
        total_penalty = sum(penalty[i.status] * sev_mult[i.severity] for i in items)
        return max(0, round(100 - total_penalty))

    security = score_for(by_cat.get("Security", []))
    cost = score_for(by_cat.get("Cost", []))
    reliability = score_for(by_cat.get("Reliability", []))
    compliance = score_for(by_cat.get("Compliance", []))
    overall = round((security + cost + reliability + compliance) / 4)

    return {
        "overall": overall, "security": security, "cost": cost,
        "reliability": reliability, "compliance": compliance, "is_demo": True,
    }


def security_summary(db: Session) -> dict:
    findings = db.query(GovernanceFinding).filter(GovernanceFinding.category == "Security").all()
    from app.models.models import SecurityFinding
    sec_findings = db.query(SecurityFinding).all()
    counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
    for f in sec_findings:
        counts[f.severity.value] += 1
    weight = {"CRITICAL": 25, "HIGH": 12, "MEDIUM": 5, "LOW": 2}
    penalty = sum(counts[k] * weight[k] for k in counts)
    score = max(0, 100 - penalty)
    return {
        "score": score, "critical": counts["CRITICAL"], "high": counts["HIGH"],
        "medium": counts["MEDIUM"], "low": counts["LOW"], "is_demo": True,
    }


def health_overview(db: Session) -> list[dict]:
    rows = (
        db.query(HealthSnapshot, Resource)
        .join(Resource, HealthSnapshot.resource_id == Resource.id)
        .all()
    )
    out = []
    for h, r in rows:
        out.append({
            "resource_id": r.id, "resource_name": r.name, "status": h.status,
            "cpu_pct": h.cpu_pct, "memory_pct": h.memory_pct,
            "availability_pct": h.availability_pct, "network_mbps": h.network_mbps,
            "last_checked": h.checked_at, "is_demo": True,
        })
    return out


def health_score(db: Session) -> int:
    snaps = db.query(HealthSnapshot).all()
    if not snaps:
        return 100
    weight = {"Healthy": 100, "Degraded": 65, "Unhealthy": 20}
    avg = sum(weight.get(s.status, 50) for s in snaps) / len(snaps)
    return round(avg)


def dashboard_summary(db: Session) -> dict:
    costs = cost_summary(db)
    resource_count = db.query(Resource).count()
    hscore = health_score(db)
    from app.models.models import Recommendation
    savings = db.query(func.coalesce(func.sum(Recommendation.estimated_savings), 0.0)).scalar()
    return {
        "monthly_spend": costs["current_month"],
        "forecast": costs["forecast"],
        "resource_count": resource_count,
        "health_score": hscore,
        "savings_opportunity": round(savings, 2),
        "is_demo": True,
    }
