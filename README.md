# CloudOps360

AI-powered cloud governance, FinOps, and DevOps control center. Targets Azure
first, with the integration layer designed so AWS/GCP can be added later
without touching business logic.

## What's actually working right now

This is being built incrementally (see **Roadmap** below) rather than
scaffolded all at once. As of this commit:

- ✅ **Backend**: fully working FastAPI app, all endpoints in the spec are
  implemented and tested (10/10 tests passing), running against Postgres
  (or SQLite locally with no Docker).
- ✅ **Demo data**: realistic, internally-consistent seed data — cost splits,
  resource relationships, findings and recommendations all cross-reference
  correctly. The app works with zero Azure credentials.
- ✅ **AI Assistant**: context-grounded chat endpoint *and* a working chat UI
  with suggested prompts. Works with no API key (deterministic responses
  built from real computed data) or with a real OpenAI-compatible key.
- ✅ **Frontend**: Next.js 14 + TypeScript + Tailwind, builds clean with zero
  type errors and zero lint warnings across all 11 routes. **Every sidebar
  page is now wired to live data**: Dashboard, FinOps (daily spend + service
  breakdown with a time-range toggle), Resources (filterable table + detail
  drawer), Governance (score rings + rule table), Security (score KPIs +
  findings), Health (per-resource CPU/memory/availability bars), 
  Recommendations (category filters + savings total), Reports (list + JSON
  download), AI Assistant (full chat UI). Settings remains a labeled stub —
  it wasn't part of this build slice.
- ✅ **Docker Compose**: postgres + backend + frontend.
- ✅ **Terraform**: matches the network/compute topology described for this
  project. No existing `.tf` files were found in this workspace to preserve,
  so this was written fresh — see `infra/terraform/README.md` before
  applying against a real subscription.
- ✅ **CI**: GitHub Actions for backend tests, frontend lint+build, Terraform
  fmt/validate. Deploy workflow is a placeholder, intentionally not wired to
  Azure yet.
- ⏳ **Not built yet**: CSV/PDF report export (JSON export works now), live
  Azure cost/monitor clients, governance/security rule engine beyond the
  seeded findings, Settings page, resource-level cost attribution charts.

## Quick start

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend docs: http://localhost:8000/docs

No Azure account needed — `CLOUDOPS360_MODE=demo` is the default.

### Without Docker

```bash
# backend
cd backend
pip install -r requirements.txt --break-system-packages   # or use a venv
echo "CLOUDOPS360_MODE=demo
DATABASE_URL=sqlite:///./cloudops360_dev.db" > .env
uvicorn app.main:app --reload

# frontend, in another terminal
cd frontend
npm install
npm run dev
```

## Tech stack

Frontend: Next.js, React, TypeScript, Tailwind CSS, Recharts, Lucide.
Backend: FastAPI, Pydantic, SQLAlchemy, PostgreSQL.
Infra: Terraform, Docker Compose, GitHub Actions.
AI: OpenAI-compatible provider abstraction (`app/services/ai_service.py`),
context-grounded (never sends the raw DB to the model).

## Environment variables

See `.env.example`. Never commit `.env` — only `.env.example` is tracked.

## Project structure

```
cloudops360/
├── frontend/        Next.js app
├── backend/         FastAPI app (app/api, app/core, app/models, app/schemas,
│                     app/services, app/integrations/azure)
├── infra/terraform/ Azure infrastructure
├── docs/            architecture, azure setup, terraform, API reference
└── .github/workflows/ CI + deploy placeholder
```

## Testing

```bash
cd backend && pytest -q          # 10 passed
cd frontend && npm run build     # builds clean, 0 type errors
cd infra/terraform && terraform fmt -check -recursive && terraform validate
```

## Roadmap

Remaining work, in build order:

1. **Settings page** — environment selection (Azure/AWS/GCP), API key
   management, team settings. No backend endpoint exists for this yet.
2. **CSV/PDF export** on Reports (JSON export is live now).
3. **Live Azure cost/monitor clients** in
   `app/integrations/azure/{cost,monitor}_client.py` (currently stubs that
   raise `NotImplementedError` — resource listing and subscription lookup
   are already implemented live).
4. **Resource-level cost attribution** — currently cost snapshots are
   service-level only; linking them to individual resources would unlock
   a per-resource cost view in the Resources drawer.
5. **Governance/security rule engine** — findings are currently seeded
   demo data; a real rule evaluator would compute these from actual
   resource properties (e.g. flag any NSG rule with `source: "*"` on port 22).
6. `terraform validate` against a real Azure provider (not run in the
   sandbox this was built in — no CLI/registry access there).

## Security

- No secrets committed; `.env` is gitignored, only `.env.example` tracked.
- Azure credentials are backend-only, never sent to the frontend.
- Backend VM has no public IP; NSG scoping is defined in Terraform.
