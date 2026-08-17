import datetime as dt

from pydantic import BaseModel, ConfigDict


class ORMBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ResourceOut(ORMBase):
    id: str
    name: str
    type: str
    region: str
    status: str
    environment: str
    resource_group: str
    monthly_cost: float
    tags: dict
    properties: dict
    is_demo: bool


class CostSummaryOut(BaseModel):
    current_month: float
    previous_month: float
    mom_change_pct: float
    forecast: float
    budget: float
    budget_utilization_pct: float
    is_demo: bool


class CostTrendPoint(BaseModel):
    date: dt.date
    amount: float


class CostBreakdownItem(BaseModel):
    service: str
    amount: float
    pct_of_total: float


class GovernanceFindingOut(ORMBase):
    id: str
    rule_name: str
    category: str
    severity: str
    status: str
    affected_resource_id: str | None
    recommendation: str


class GovernanceScoreOut(BaseModel):
    overall: int
    security: int
    cost: int
    reliability: int
    compliance: int
    is_demo: bool


class SecurityFindingOut(ORMBase):
    id: str
    title: str
    severity: str
    resource_id: str | None
    description: str
    impact: str
    recommendation: str


class SecuritySummaryOut(BaseModel):
    score: int
    critical: int
    high: int
    medium: int
    low: int
    is_demo: bool


class HealthResourceOut(BaseModel):
    resource_id: str
    resource_name: str
    status: str
    cpu_pct: float
    memory_pct: float
    availability_pct: float
    network_mbps: float
    last_checked: dt.datetime
    is_demo: bool


class RecommendationOut(ORMBase):
    id: str
    title: str
    category: str
    severity: str
    resource_id: str | None
    current_state: str
    recommended_action: str
    estimated_savings: float
    confidence: str


class DashboardSummaryOut(BaseModel):
    monthly_spend: float
    forecast: float
    resource_count: int
    health_score: int
    savings_opportunity: float
    is_demo: bool


class ReportOut(ORMBase):
    id: str
    name: str
    report_type: str
    period: str
    generated_at: dt.datetime
    data: dict


class AIChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None


class AIChatResponse(BaseModel):
    reply: str
    conversation_id: str
