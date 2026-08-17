const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);
  return res.json();
}

export interface DashboardSummary {
  monthly_spend: number;
  forecast: number;
  resource_count: number;
  health_score: number;
  savings_opportunity: number;
  is_demo: boolean;
}

export interface CostBreakdownItem {
  service: string;
  amount: number;
  pct_of_total: number;
}

export interface CostTrendPoint {
  date: string;
  amount: number;
}

export interface CostSummary {
  current_month: number;
  previous_month: number;
  mom_change_pct: number;
  forecast: number;
  budget: number;
  budget_utilization_pct: number;
  is_demo: boolean;
}

export interface ResourceItem {
  id: string;
  name: string;
  type: string;
  region: string;
  status: string;
  environment: string;
  resource_group: string;
  monthly_cost: number;
  tags: Record<string, string>;
  properties: Record<string, unknown>;
  is_demo: boolean;
}

export interface GovernanceScore {
  overall: number;
  security: number;
  cost: number;
  reliability: number;
  compliance: number;
  is_demo: boolean;
}

export interface GovernanceFinding {
  id: string;
  rule_name: string;
  category: string;
  severity: string;
  status: "PASS" | "WARNING" | "FAIL";
  affected_resource_id: string | null;
  recommendation: string;
}

export interface SecuritySummary {
  score: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  is_demo: boolean;
}

export interface SecurityFinding {
  id: string;
  title: string;
  severity: string;
  resource_id: string | null;
  description: string;
  impact: string;
  recommendation: string;
}

export interface HealthResource {
  resource_id: string;
  resource_name: string;
  status: string;
  cpu_pct: number;
  memory_pct: number;
  availability_pct: number;
  network_mbps: number;
  last_checked: string;
  is_demo: boolean;
}

export interface Recommendation {
  id: string;
  title: string;
  category: string;
  severity: string;
  resource_id: string | null;
  current_state: string;
  recommended_action: string;
  estimated_savings: number;
  confidence: string;
}

export interface Report {
  id: string;
  name: string;
  report_type: string;
  period: string;
  generated_at: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export const api = {
  dashboardSummary: () => get<DashboardSummary>("/dashboard/summary"),
  costSummary: () => get<CostSummary>("/costs/summary"),
  costBreakdown: () => get<CostBreakdownItem[]>("/costs/breakdown"),
  costTrend: (days = 30) => get<CostTrendPoint[]>(`/costs/trends?days=${days}`),
  resources: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return get<ResourceItem[]>(`/resources${qs}`);
  },
  resource: (id: string) => get<ResourceItem>(`/resources/${id}`),
  governanceScore: () => get<GovernanceScore>("/governance/score"),
  governanceFindings: () => get<GovernanceFinding[]>("/governance/findings"),
  securitySummary: () => get<SecuritySummary>("/security/summary"),
  securityFindings: () => get<SecurityFinding[]>("/security/findings"),
  healthResources: () => get<HealthResource[]>("/health/resources"),
  recommendations: (category?: string) =>
    get<Recommendation[]>(`/recommendations${category ? `?category=${category}` : ""}`),
  reports: () => get<Report[]>("/reports"),
  aiChat: (message: string, conversationId?: string) =>
    post<{ reply: string; conversation_id: string }>("/ai/chat", {
      message,
      conversation_id: conversationId,
    }),
};
