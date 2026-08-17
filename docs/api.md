# API Reference

Base path: `/api/v1`. Full interactive docs at `/docs` (Swagger) once the
backend is running.

| Endpoint | Method | Description |
|---|---|---|
| `/health` | GET | Liveness check |
| `/dashboard/summary` | GET | KPI cards for the overview page |
| `/costs/summary` | GET | Current/previous month, forecast, budget utilization |
| `/costs/trends?days=30` | GET | Daily spend time series |
| `/costs/breakdown` | GET | Current-month spend by service |
| `/costs/forecast` | GET | Forecast + budget utilization only |
| `/resources` | GET | Filterable inventory (`type`, `region`, `status`, `environment`, `resource_group`, `search`) |
| `/resources/{id}` | GET | Single resource detail |
| `/governance/score` | GET | Overall + per-category governance score |
| `/governance/findings` | GET | Rule-by-rule findings |
| `/security/summary` | GET | Score + severity counts |
| `/security/findings` | GET | Individual security findings |
| `/health/resources` | GET | Per-resource CPU/memory/availability/network |
| `/recommendations` | GET | Optimization items, optional `category` filter |
| `/reports` | GET | Generates (once) and lists the 5 standard reports |
| `/ai/chat` | POST | `{ "message": str, "conversation_id"?: str }` → `{ "reply": str, "conversation_id": str }` |

All demo-sourced responses include `"is_demo": true`.
