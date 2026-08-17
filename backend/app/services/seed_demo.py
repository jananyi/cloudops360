import datetime as dt
import random

from sqlalchemy.orm import Session

from app.models.models import (
    Alert,
    CostSnapshot,
    GovernanceFinding,
    HealthSnapshot,
    Recommendation,
    Resource,
    RuleStatus,
    SecurityFinding,
    Severity,
    Confidence,
)

RG = "rg-cloudops360-dev-eastus"
REGION = "East US"

# Service split matches spec section 28 exactly (sums to $1,248)
SERVICE_SPLIT = {
    "Compute": 720.0,
    "Storage": 184.0,
    "Networking": 91.0,
    "Database": 163.0,
    "Other": 90.0,
}


def _resource(name, type_, monthly_cost, status="Running", environment="Production", properties=None, tags=None):
    return Resource(
        name=name,
        type=type_,
        region=REGION,
        status=status,
        environment=environment,
        resource_group=RG,
        monthly_cost=monthly_cost,
        tags=tags or {"environment": environment.lower()},
        properties=properties or {},
        is_demo=True,
    )


def seed_if_empty(db: Session) -> None:
    if db.query(Resource).count() > 0:
        return

    resources = [
        _resource(
            "vm-frontend", "Virtual Machine", 312.0,
            properties={
                "size": "Standard_D2ads_v5", "os": "Ubuntu 22.04 LTS",
                "private_ip": "10.0.1.4", "public_ip": "20.24.118.55",
                "subnet": "snet-frontend", "vnet": "vnet-cloudops360-dev",
                "nsg": "nsg-frontend",
            },
        ),
        _resource(
            "vm-backend", "Virtual Machine", 268.0, status="Running",
            properties={
                "size": "Standard_D2ads_v5", "os": "Ubuntu 22.04 LTS",
                "private_ip": "10.0.2.4", "public_ip": None,
                "subnet": "snet-backend", "vnet": "vnet-cloudops360-dev",
                "nsg": "nsg-backend",
            },
        ),
        _resource("vnet-cloudops360-dev", "Virtual Network", 0.0,
                   properties={"address_space": "10.0.0.0/16"}),
        _resource("snet-frontend", "Subnet", 0.0, properties={"cidr": "10.0.1.0/24"}),
        _resource("snet-backend", "Subnet", 0.0, properties={"cidr": "10.0.2.0/24"}),
        _resource("nsg-frontend", "Network Security Group", 0.0,
                   properties={"rules": ["Allow HTTPS 443", "Allow SSH 22"]}),
        _resource("nsg-backend", "Network Security Group", 0.0,
                   properties={"rules": ["Allow TCP 8080 from snet-frontend"]}),
        _resource("pip-frontend", "Public IP", 4.0, properties={"ip": "20.24.118.55", "sku": "Standard"}),
        _resource("nic-frontend", "Network Interface", 0.0),
        _resource("nic-backend", "Network Interface", 0.0),
        _resource("disk-frontend-osdisk", "Managed Disk", 19.0, properties={"size_gb": 128, "tier": "Premium SSD"}),
        _resource("disk-backend-osdisk", "Managed Disk", 19.0, properties={"size_gb": 128, "tier": "Premium SSD"}),
        _resource("disk-backend-data-unused", "Managed Disk", 22.0, status="Unattached",
                   properties={"size_gb": 256, "tier": "Standard SSD"}, tags={}),
        _resource("cloudops360-storage", "Storage Account", 61.0, properties={"tier": "Hot", "redundancy": "LRS"}),
        _resource("cloudops360-db", "PostgreSQL Flexible Server", 163.0,
                   properties={"tier": "General Purpose", "vcores": 2, "storage_gb": 64}),
        _resource("cloudops360-loadbalancer", "Load Balancer", 26.0),
        _resource("pip-unused-legacy", "Public IP", 4.0, status="Unattached", tags={}),
    ]
    db.add_all(resources)
    db.flush()

    by_name = {r.name: r for r in resources}

    # --- Cost snapshots: 90 days of daily spend per service, consistent totals ---
    today = dt.date.today()
    for days_ago in range(89, -1, -1):
        d = today - dt.timedelta(days=days_ago)
        # gentle upward trend + weekday noise, Compute trending up ~18% over the period
        trend = 1.0 + (0.18 * (89 - days_ago) / 89)
        for service, monthly_total in SERVICE_SPLIT.items():
            daily_base = monthly_total / 30.0
            noise = random.uniform(0.85, 1.15)
            amount = round(daily_base * (trend if service == "Compute" else 1.0) * noise, 2)
            db.add(CostSnapshot(service=service, date=d, amount=amount, region=REGION,
                                 environment="Production", is_demo=True))

    # --- Governance findings ---
    governance = [
        ("Public SSH access", "Security", Severity.HIGH, RuleStatus.WARNING, by_name["nsg-frontend"].id,
         "Restrict SSH (22) to specific IP ranges instead of any source."),
        ("Resource tagging", "Compliance", Severity.LOW, RuleStatus.WARNING, by_name["pip-unused-legacy"].id,
         "Apply required tags (environment, owner, cost-center) to all resources."),
        ("Allowed regions", "Compliance", Severity.LOW, RuleStatus.PASS, None,
         "All resources are within the approved East US region."),
        ("Encryption at rest", "Security", Severity.MEDIUM, RuleStatus.PASS, None,
         "Managed disks and storage accounts use platform-managed encryption."),
        ("Public IP usage", "Cost", Severity.MEDIUM, RuleStatus.WARNING, by_name["pip-unused-legacy"].id,
         "Deallocate unused public IPs to avoid ongoing charges."),
        ("Network security", "Security", Severity.LOW, RuleStatus.PASS, None,
         "Backend subnet is correctly isolated from public internet."),
        ("Backup configuration", "Reliability", Severity.MEDIUM, RuleStatus.FAIL, by_name["vm-backend"].id,
         "Enable Azure Backup for vm-backend; no backup policy currently attached."),
    ]
    for name, category, sev, status, res_id, rec in governance:
        db.add(GovernanceFinding(rule_name=name, category=category, severity=sev, status=status,
                                  affected_resource_id=res_id, recommendation=rec, is_demo=True))

    # --- Security findings ---
    security = [
        ("SSH open to internet", Severity.HIGH, by_name["nsg-frontend"].id,
         "nsg-frontend allows inbound TCP 22 from Any source.",
         "Increases risk of brute-force login attempts against vm-frontend.",
         "Scope the SSH rule to your office/VPN IP range or use Azure Bastion."),
        ("Public IP detected", Severity.MEDIUM, by_name["pip-unused-legacy"].id,
         "pip-unused-legacy is allocated but not attached to any resource.",
         "Unused public IPs increase attack surface and cost.",
         "Release the unused public IP."),
        ("Missing encryption in transit policy", Severity.LOW, by_name["cloudops360-loadbalancer"].id,
         "Load balancer does not enforce TLS-only backend pool traffic.",
         "Traffic between LB and backend could be intercepted on a compromised network segment.",
         "Enforce HTTPS/TLS on all backend pool listeners."),
        ("Missing tags", Severity.LOW, by_name["disk-backend-data-unused"].id,
         "disk-backend-data-unused has no owner or environment tags.",
         "Makes cost attribution and cleanup decisions harder.",
         "Apply standard tagging policy or schedule for deletion."),
    ]
    for title, sev, res_id, desc, impact, rec in security:
        db.add(SecurityFinding(title=title, severity=sev, resource_id=res_id, description=desc,
                                impact=impact, recommendation=rec, is_demo=True))

    # --- Recommendations ---
    recs = [
        ("Right-size vm-frontend", "Cost", Severity.LOW, by_name["vm-frontend"].id,
         "Standard_D2ads_v5, avg CPU 11% over 30 days", "Evaluate Standard_B2ts_v2 for this workload.",
         31.0, Confidence.MEDIUM),
        ("Stop or resize idle vm-backend", "Cost", Severity.MEDIUM, by_name["vm-backend"].id,
         "Running 24/7, avg CPU 6% outside business hours", "Schedule auto-shutdown or resize to a burstable SKU.",
         42.0, Confidence.HIGH),
        ("Delete unattached disk", "Cost", Severity.LOW, by_name["disk-backend-data-unused"].id,
         "256GB Standard SSD, unattached for 34 days", "Delete disk-backend-data-unused if no longer needed.",
         22.0, Confidence.HIGH),
        ("Release unused public IP", "Cost", Severity.LOW, by_name["pip-unused-legacy"].id,
         "Standard public IP, not attached to any NIC", "Release pip-unused-legacy.",
         4.0, Confidence.HIGH),
        ("Restrict SSH exposure", "Security", Severity.HIGH, by_name["nsg-frontend"].id,
         "NSG allows 22/tcp from any source", "Scope SSH access to trusted IP ranges or use Bastion.",
         0.0, Confidence.HIGH),
        ("Enable backup for vm-backend", "Reliability", Severity.MEDIUM, by_name["vm-backend"].id,
         "No backup policy attached", "Enable Azure Backup with a daily retention policy.",
         0.0, Confidence.MEDIUM),
        ("Apply required tags", "Governance", Severity.LOW, by_name["pip-unused-legacy"].id,
         "Missing owner/cost-center tags", "Apply standard tag set via policy.",
         0.0, Confidence.MEDIUM),
    ]
    for title, category, sev, res_id, current, action, savings, conf in recs:
        db.add(Recommendation(title=title, category=category, severity=sev, resource_id=res_id,
                               current_state=current, recommended_action=action,
                               estimated_savings=savings, confidence=conf, is_demo=True))

    # --- Health snapshots (one current snapshot per compute-ish resource) ---
    health_targets = [
        ("vm-frontend", "Healthy", 11, 34, 99.98, 42),
        ("vm-backend", "Healthy", 6, 22, 99.95, 18),
        ("cloudops360-db", "Degraded", 71, 68, 99.2, 55),
        ("cloudops360-loadbalancer", "Healthy", 4, 10, 100.0, 120),
    ]
    for name, status, cpu, mem, avail, net in health_targets:
        r = by_name.get(name)
        if r:
            db.add(HealthSnapshot(resource_id=r.id, status=status, cpu_pct=cpu, memory_pct=mem,
                                   availability_pct=avail, network_mbps=net, is_demo=True))

    # --- Alerts ---
    alerts = [
        ("Cost anomaly detected", Severity.HIGH, by_name["cloudops360-db"].id,
         "Database spend is 24% above forecast for this billing cycle."),
        ("Unused public IP", Severity.MEDIUM, by_name["pip-unused-legacy"].id,
         "pip-unused-legacy has been unattached for 34 days."),
        ("Unencrypted transit risk", Severity.LOW, by_name["cloudops360-loadbalancer"].id,
         "Load balancer listener does not enforce TLS-only traffic."),
        ("Idle VM detected", Severity.MEDIUM, by_name["vm-backend"].id,
         "vm-backend CPU utilization has stayed below 10% for 7 consecutive days."),
    ]
    for title, sev, res_id, message in alerts:
        db.add(Alert(title=title, severity=sev, resource_id=res_id, message=message, is_demo=True))

    db.commit()
