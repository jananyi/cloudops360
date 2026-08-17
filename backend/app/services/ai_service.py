"""
AIService: cloud copilot backend.

Design:
- Never dumps the raw database to the model.
- Builds a small, structured JSON "context bundle" from the other services
  (cost summary/breakdown, governance score, top security findings, top
  recommendations) and includes only that in the prompt.
- Provider is abstracted behind `_call_llm` so swapping to any
  OpenAI-compatible endpoint only requires changing that one function.
"""
import json
import os

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.services import analytics
from app.models.models import SecurityFinding, Recommendation

settings = get_settings()


def build_context(db: Session) -> dict:
    costs = analytics.cost_summary(db)
    breakdown = analytics.cost_breakdown(db)
    governance = analytics.governance_score(db)
    security = analytics.security_summary(db)

    top_security = (
        db.query(SecurityFinding)
        .order_by(SecurityFinding.severity.desc())
        .limit(5)
        .all()
    )
    top_recs = (
        db.query(Recommendation)
        .order_by(Recommendation.estimated_savings.desc())
        .limit(5)
        .all()
    )

    return {
        "cost_summary": costs,
        "cost_breakdown": breakdown,
        "governance_score": governance,
        "security_summary": security,
        "top_security_findings": [
            {"title": f.title, "severity": f.severity.value, "recommendation": f.recommendation}
            for f in top_security
        ],
        "top_recommendations": [
            {"title": r.title, "category": r.category, "estimated_savings": r.estimated_savings,
             "recommended_action": r.recommended_action}
            for r in top_recs
        ],
    }


SYSTEM_PROMPT = (
    "You are the CloudOps360 AI Assistant, a cloud copilot for FinOps, governance, "
    "security and resource questions about a customer's Azure environment. "
    "You are given a compact JSON context bundle with the current state — use only "
    "that data, do not invent numbers. If the context doesn't cover the question, say so. "
    "Be concise, concrete, and reference specific resources or figures from the context."
)


def _call_llm(user_message: str, context: dict) -> str:
    """Calls an OpenAI-compatible chat completions endpoint if AI_API_KEY is set.
    Falls back to a deterministic local answer (still using the real context) in
    demo mode so the assistant works with no API key configured."""
    if not settings.AI_API_KEY:
        return _fallback_answer(user_message, context)

    try:
        import httpx

        base_url = os.environ.get("AI_BASE_URL", "https://api.openai.com/v1")
        resp = httpx.post(
            f"{base_url}/chat/completions",
            headers={"Authorization": f"Bearer {settings.AI_API_KEY}"},
            json={
                "model": os.environ.get("AI_MODEL", "gpt-4o-mini"),
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": f"Context:\n{json.dumps(context)}\n\nQuestion: {user_message}"},
                ],
                "max_tokens": 500,
            },
            timeout=20.0,
        )
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]
    except Exception as exc:  # network/provider errors shouldn't crash the endpoint
        return f"(AI provider error, showing local summary instead: {exc})\n\n" + _fallback_answer(user_message, context)


def _fallback_answer(user_message: str, context: dict) -> str:
    """Deterministic, context-grounded answer used when no AI_API_KEY is configured."""
    msg = user_message.lower()
    costs = context["cost_summary"]
    breakdown = context["cost_breakdown"]

    if "why" in msg and "cost" in msg or "increase" in msg:
        top = breakdown[0] if breakdown else None
        top_line = f"{top['service']} is your largest cost driver at ${top['amount']} ({top['pct_of_total']}% of spend)." if top else ""
        return (
            f"Month-to-date spend is ${costs['current_month']}, "
            f"{'up' if costs['mom_change_pct'] >= 0 else 'down'} {abs(costs['mom_change_pct'])}% vs last month. "
            f"{top_line} Forecast for the month is ${costs['forecast']} against a ${costs['budget']} budget."
        )
    if "expensive" in msg or "resource" in msg and "cost" in msg:
        lines = [f"- {b['service']}: ${b['amount']} ({b['pct_of_total']}%)" for b in breakdown]
        return "Cost breakdown by service:\n" + "\n".join(lines)
    if "expos" in msg or "public" in msg or "security" in msg:
        findings = context["top_security_findings"]
        if not findings:
            return "No significant public exposure findings right now."
        lines = [f"- [{f['severity']}] {f['title']} — {f['recommendation']}" for f in findings]
        return "Security findings:\n" + "\n".join(lines)
    if "optimi" in msg:
        recs = context["top_recommendations"]
        lines = [f"- {r['title']} (~${r['estimated_savings']}/mo, {r['category']}): {r['recommended_action']}" for r in recs]
        return "Top optimization opportunities:\n" + "\n".join(lines)
    if "govern" in msg:
        g = context["governance_score"]
        return (
            f"Governance score is {g['overall']}/100 — "
            f"Security {g['security']}, Cost {g['cost']}, Reliability {g['reliability']}, Compliance {g['compliance']}."
        )
    if "network" in msg:
        return (
            "Your Azure network: vnet-cloudops360-dev (10.0.0.0/16) with two subnets — "
            "snet-frontend (10.0.1.0/24, public-facing via pip-frontend) and "
            "snet-backend (10.0.2.0/24, private only, reachable from the frontend subnet on TCP 8080)."
        )

    g = context["governance_score"]
    return (
        f"Here's a quick snapshot: spend ${costs['current_month']} this month "
        f"({costs['mom_change_pct']:+.1f}% MoM), governance score {g['overall']}/100, "
        f"security score {context['security_summary']['score']}/100. "
        "Ask me about cost drivers, security exposure, or optimization opportunities for specifics."
    )


def chat(db: Session, message: str) -> str:
    context = build_context(db)
    return _call_llm(message, context)
