import datetime as dt
import enum
import uuid

from sqlalchemy import JSON, DateTime, Enum, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.db import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> dt.datetime:
    return dt.datetime.now(dt.timezone.utc)


class Severity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class RuleStatus(str, enum.Enum):
    PASS = "PASS"
    WARNING = "WARNING"
    FAIL = "FAIL"


class Confidence(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class Resource(Base):
    __tablename__ = "resources"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    name: Mapped[str] = mapped_column(String, index=True)
    type: Mapped[str] = mapped_column(String, index=True)  # e.g. Virtual Machine, VNet, NSG, Public IP
    region: Mapped[str] = mapped_column(String, default="East US")
    status: Mapped[str] = mapped_column(String, default="Running")  # Running, Stopped, Degraded
    environment: Mapped[str] = mapped_column(String, default="Production")
    resource_group: Mapped[str] = mapped_column(String, default="rg-cloudops360-dev-eastus")
    monthly_cost: Mapped[float] = mapped_column(Float, default=0.0)
    tags: Mapped[dict] = mapped_column(JSON, default=dict)
    properties: Mapped[dict] = mapped_column(JSON, default=dict)  # size/OS/IPs/subnet/vnet/nsg etc.
    is_demo: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime, default=_now)

    cost_snapshots: Mapped[list["CostSnapshot"]] = relationship(back_populates="resource")
    health_snapshots: Mapped[list["HealthSnapshot"]] = relationship(back_populates="resource")
    recommendations: Mapped[list["Recommendation"]] = relationship(back_populates="resource")


class CostSnapshot(Base):
    __tablename__ = "cost_snapshots"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    resource_id: Mapped[str | None] = mapped_column(ForeignKey("resources.id"), nullable=True)
    service: Mapped[str] = mapped_column(String, index=True)  # Compute, Storage, Networking, Database, Other
    date: Mapped[dt.date] = mapped_column(index=True)
    amount: Mapped[float] = mapped_column(Float)
    region: Mapped[str] = mapped_column(String, default="East US")
    environment: Mapped[str] = mapped_column(String, default="Production")
    is_demo: Mapped[bool] = mapped_column(default=True)

    resource: Mapped["Resource | None"] = relationship(back_populates="cost_snapshots")


class GovernanceFinding(Base):
    __tablename__ = "governance_findings"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    rule_name: Mapped[str] = mapped_column(String)
    category: Mapped[str] = mapped_column(String)  # Security, Cost, Reliability, Compliance
    severity: Mapped[Severity] = mapped_column(Enum(Severity), default=Severity.MEDIUM)
    status: Mapped[RuleStatus] = mapped_column(Enum(RuleStatus), default=RuleStatus.WARNING)
    affected_resource_id: Mapped[str | None] = mapped_column(ForeignKey("resources.id"), nullable=True)
    recommendation: Mapped[str] = mapped_column(Text, default="")
    is_demo: Mapped[bool] = mapped_column(default=True)


class SecurityFinding(Base):
    __tablename__ = "security_findings"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    title: Mapped[str] = mapped_column(String)
    severity: Mapped[Severity] = mapped_column(Enum(Severity), default=Severity.MEDIUM)
    resource_id: Mapped[str | None] = mapped_column(ForeignKey("resources.id"), nullable=True)
    description: Mapped[str] = mapped_column(Text, default="")
    impact: Mapped[str] = mapped_column(Text, default="")
    recommendation: Mapped[str] = mapped_column(Text, default="")
    is_demo: Mapped[bool] = mapped_column(default=True)


class Recommendation(Base):
    __tablename__ = "recommendations"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    title: Mapped[str] = mapped_column(String)
    category: Mapped[str] = mapped_column(String)  # Cost, Security, Performance, Reliability, Governance
    severity: Mapped[Severity] = mapped_column(Enum(Severity), default=Severity.MEDIUM)
    resource_id: Mapped[str | None] = mapped_column(ForeignKey("resources.id"), nullable=True)
    current_state: Mapped[str] = mapped_column(Text, default="")
    recommended_action: Mapped[str] = mapped_column(Text, default="")
    estimated_savings: Mapped[float] = mapped_column(Float, default=0.0)
    confidence: Mapped[Confidence] = mapped_column(Enum(Confidence), default=Confidence.MEDIUM)
    is_demo: Mapped[bool] = mapped_column(default=True)

    resource: Mapped["Resource | None"] = relationship(back_populates="recommendations")


class HealthSnapshot(Base):
    __tablename__ = "health_snapshots"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    resource_id: Mapped[str] = mapped_column(ForeignKey("resources.id"))
    status: Mapped[str] = mapped_column(String, default="Healthy")  # Healthy, Degraded, Unhealthy
    cpu_pct: Mapped[float] = mapped_column(Float, default=0.0)
    memory_pct: Mapped[float] = mapped_column(Float, default=0.0)
    availability_pct: Mapped[float] = mapped_column(Float, default=100.0)
    network_mbps: Mapped[float] = mapped_column(Float, default=0.0)
    checked_at: Mapped[dt.datetime] = mapped_column(DateTime, default=_now)
    is_demo: Mapped[bool] = mapped_column(default=True)

    resource: Mapped["Resource"] = relationship(back_populates="health_snapshots")


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    title: Mapped[str] = mapped_column(String)
    severity: Mapped[Severity] = mapped_column(Enum(Severity), default=Severity.MEDIUM)
    resource_id: Mapped[str | None] = mapped_column(ForeignKey("resources.id"), nullable=True)
    message: Mapped[str] = mapped_column(Text, default="")
    acknowledged: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime, default=_now)
    is_demo: Mapped[bool] = mapped_column(default=True)


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=_uuid)
    name: Mapped[str] = mapped_column(String)
    report_type: Mapped[str] = mapped_column(String)  # cost, governance, security, optimization, executive
    period: Mapped[str] = mapped_column(String, default="Monthly")
    generated_at: Mapped[dt.datetime] = mapped_column(DateTime, default=_now)
    data: Mapped[dict] = mapped_column(JSON, default=dict)
    is_demo: Mapped[bool] = mapped_column(default=True)
