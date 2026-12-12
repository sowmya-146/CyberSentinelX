from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, EmailStr, Field

# =========================
# User Schemas
# =========================

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: str

    model_config = {
        "from_attributes": True
    }


class Token(BaseModel):
    access_token: str
    token_type: str


# =========================
# Dashboard Schema
# =========================

class DashboardSummary(BaseModel):
    security_score: int
    active_alerts: int
    open_risks: int
    compliance_score: int


# =========================
# Risk Schemas
# =========================

class RiskCreate(BaseModel):
    # Identification
    title: str
    description: str | None = None
    category: str

    # Risk context
    asset: str | None = None
    threat: str | None = None
    vulnerability: str | None = None

    # Inherent assessment
    likelihood: int = Field(default=3, ge=1, le=5)
    impact: int = Field(default=3, ge=1, le=5)
    inherent_score: int | None = None
    severity: str | None = None

    # Ownership
    owner: str

    # Treatment
    treatment_strategy: Literal["Avoid", "Mitigate", "Transfer", "Accept"] = "Mitigate"
    treatment_plan: str | None = None
    target_date: date | None = None

    # Residual assessment
    residual_likelihood: int = Field(default=3, ge=1, le=5)
    residual_impact: int = Field(default=3, ge=1, le=5)
    residual_score: int | None = None

    # Lifecycle
    status: Literal[
        "Open",
        "Under Assessment",
        "Treatment In Progress",
        "Accepted",
        "Closed"
    ] = "Open"
    review_date: date | None = None


class RiskResponse(RiskCreate):
    id: int

    # Wazuh monitoring fields
    wazuh_event_count: int
    risk_score: int
    source: str
    last_detected: datetime | None = None

    model_config = {
        "from_attributes": True
    }

# =========================
# Security Event Schemas
# =========================

class SecurityEventCreate(BaseModel):
    event_name: str
    severity: str
    source: str
    assigned_to: str


class SecurityEventResponse(SecurityEventCreate):
    id: int
    status: str

    model_config = {
        "from_attributes": True
    }

# =========================
# Compliance Management
# =========================

class ComplianceCreate(BaseModel):
    standard: str
    framework: str
    status: str
    compliance_percentage: int
    owner: str


class ComplianceResponse(ComplianceCreate):
    id: int
    wazuh_event_count: int = 0

    failed_control_count: int = 0

    source: str = "Manual"

    last_detected: str | None = None


    model_config = {
        "from_attributes": True
    }

class AssetCreate(BaseModel):
    asset_name: str
    asset_type: str
    owner: str
    department: str
    criticality: str
    ip_address: str
    operating_system: str
    status: str


class AssetResponse(AssetCreate):
    id: int

    model_config = {
        "from_attributes": True
    }

class AuditLogCreate(BaseModel):
    username: str
    module: str
    action: str
    target: str
    ip_address: str
    status: str


class AuditLogResponse(AuditLogCreate):
    id: int
    timestamp: datetime

    model_config = {
        "from_attributes": True
    }

class UserManagementCreate(BaseModel):
    username: str
    email: EmailStr
    role: str
    department: str
    status: str


class UserManagementResponse(UserManagementCreate):
    id: int

    model_config = {
        "from_attributes": True
    }

class ActivityCreate(BaseModel):
    activity: str
    performed_by: str
    module: str


class ActivityResponse(ActivityCreate):
    id: int
    timestamp: datetime

    model_config = {
        "from_attributes": True
    }