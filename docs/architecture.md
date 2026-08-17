# Architecture

```
Browser
  |
  v
Next.js Frontend (App Router, TypeScript, Tailwind, Recharts)
  |  fetch() to NEXT_PUBLIC_API_URL
  v
FastAPI Backend (Python)
  |                         |
  v                         v
PostgreSQL              Azure APIs (only in CLOUDOPS360_MODE=azure)
  |
  v
Resource / CostSnapshot / GovernanceFinding / SecurityFinding /
Recommendation / HealthSnapshot / Alert / Report
```

## Layers (backend)

- `app/api/v1/*` — FastAPI routers, one file per domain (dashboard, costs,
  resources, governance, security, health, recommendations, reports, ai).
  Thin: parse request, call a service, return a Pydantic schema.
- `app/services/analytics.py` — all derived-metric logic (cost summaries,
  forecasts, governance/security scoring, health aggregation). Pure functions
  over the DB session, no HTTP concerns, unit-testable in isolation.
- `app/services/ai_service.py` — builds a small structured JSON context bundle
  from the other services and sends *that* (not the raw DB) to the model. No
  `AI_API_KEY` configured → falls back to a deterministic, still
  context-grounded responder, so the AI Assistant works out of the box in
  demo mode.
- `app/services/seed_demo.py` — internally-consistent demo data (cost splits
  match the KPI numbers, resource IDs are referenced correctly by findings
  and recommendations) seeded once, on first startup, only when
  `CLOUDOPS360_MODE=demo`.
- `app/integrations/azure/*` — the only place the Azure SDK is imported.
  Every client raises/no-ops in demo mode and only makes live calls in
  `CLOUDOPS360_MODE=azure`. Application code depends on these interfaces,
  never on the SDK directly, so swapping in AWS/GCP later means adding
  `app/integrations/aws/` alongside this, not rewriting services.
- `app/models/models.py` — SQLAlchemy models for all 8 core entities.

## Layers (frontend)

- `app/<page>/page.tsx` — one route per sidebar item.
- `lib/api.ts` — typed fetch client, single source of truth for the API base
  URL and response shapes.
- `components/` — Sidebar, TopNav, Kpi, PageStub shared across pages.

Only the Dashboard is fully wired to live data end-to-end right now; the
other 8 pages are intentionally left as labeled stubs rather than faked —
see the roadmap in the main README for the wiring pattern to follow.

## Demo vs. live data

Every row seeded in demo mode carries `is_demo: true`, and every API
response that's demo-sourced includes `"is_demo": true` in its JSON so the
frontend can render a clear "DEMO DATA" badge (see the Dashboard page) and
never present seeded numbers as real Azure data.
