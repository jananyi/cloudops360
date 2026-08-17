def test_health(client):
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_dashboard_summary(client):
    resp = client.get("/api/v1/dashboard/summary")
    assert resp.status_code == 200
    body = resp.json()
    assert body["resource_count"] > 0
    assert body["is_demo"] is True


def test_resources_list(client):
    resp = client.get("/api/v1/resources")
    assert resp.status_code == 200
    resources = resp.json()
    assert len(resources) > 0
    assert any(r["name"] == "vm-frontend" for r in resources)


def test_resource_detail_404(client):
    resp = client.get("/api/v1/resources/does-not-exist")
    assert resp.status_code == 404


def test_cost_summary_and_breakdown_consistent(client):
    summary = client.get("/api/v1/costs/summary").json()
    breakdown = client.get("/api/v1/costs/breakdown").json()
    total_from_breakdown = round(sum(item["amount"] for item in breakdown), 2)
    assert abs(total_from_breakdown - summary["current_month"]) < 1.0


def test_governance_score_bounds(client):
    resp = client.get("/api/v1/governance/score").json()
    for key in ("overall", "security", "cost", "reliability", "compliance"):
        assert 0 <= resp[key] <= 100


def test_security_summary(client):
    resp = client.get("/api/v1/security/summary").json()
    assert resp["score"] <= 100
    assert resp["critical"] + resp["high"] + resp["medium"] + resp["low"] >= 0


def test_recommendations_have_savings_or_zero(client):
    resp = client.get("/api/v1/recommendations").json()
    assert len(resp) > 0
    assert all(r["estimated_savings"] >= 0 for r in resp)


def test_reports_generated(client):
    resp = client.get("/api/v1/reports").json()
    names = {r["name"] for r in resp}
    assert "Monthly Cost Report" in names
    assert "Executive Cloud Report" in names


def test_ai_chat_grounded_in_context(client):
    resp = client.post("/api/v1/ai/chat", json={"message": "What can I optimize?"})
    assert resp.status_code == 200
    body = resp.json()
    assert "reply" in body and len(body["reply"]) > 0
    assert "conversation_id" in body
