
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import (
    Risk,
    SecurityEvent,
    Compliance,
    ComplianceControl,
    Asset,
)
from app.dashboard_schema import DashboardResponse


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


def normalized_status(column):
    """Normalize status values for case-insensitive comparisons."""
    return func.lower(func.trim(func.coalesce(column, "")))


@router.get("/summary", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):

    # ==========================================
    # SECURITY OVERVIEW
    # ==========================================

    active_alerts = (
        db.query(SecurityEvent)
        .filter(normalized_status(SecurityEvent.status) == "open")
        .count()
    )

    open_risks = (
        db.query(Risk)
        .filter(normalized_status(Risk.status) == "open")
        .count()
    )

    compliance_avg = (
        db.query(
            func.avg(Compliance.compliance_percentage)
        ).scalar()
    )

    compliance_avg = round(float(compliance_avg or 0))

    security_score = max(
        100 - (active_alerts * 2 + open_risks),
        0
    )

    # ==========================================
    # RISK OVERVIEW
    # ==========================================

    total_risks = db.query(Risk).count()

    critical_risks = (
        db.query(Risk)
        .filter(normalized_status(Risk.severity) == "critical")
        .count()
    )

    # ==========================================
    # COMPLIANCE CONTROL OVERVIEW
    # ==========================================

    total_controls = db.query(ComplianceControl).count()

    implemented_controls = (
        db.query(ComplianceControl)
        .filter(
            normalized_status(ComplianceControl.status)
            == "implemented"
        )
        .count()
    )

    compliance_gaps = (
        db.query(ComplianceControl)
        .filter(
            normalized_status(ComplianceControl.status).in_([
                "not implemented",
                "partially implemented"
            ])
        )
        .count()
    )

    # ==========================================
    # ASSET OVERVIEW
    # ==========================================

    total_assets = db.query(Asset).count()

    active_assets = (
        db.query(Asset)
        .filter(normalized_status(Asset.status) == "active")
        .count()
    )

    critical_assets = (
        db.query(Asset)
        .filter(normalized_status(Asset.criticality) == "critical")
        .count()
    )

    # ==========================================
    # COMPLIANCE FRAMEWORK OVERVIEW
    # ==========================================

    framework_records = (
        db.query(Compliance)
        .order_by(Compliance.id.asc())
        .all()
    )

    frameworks = [
        {
            "id": framework.id,
            "framework": framework.framework,
            "standard": framework.standard,
            "status": framework.status,
            "compliance_percentage": framework.compliance_percentage,
            "owner": framework.owner,
        }
        for framework in framework_records
    ]

    # ==========================================
    # FINAL DASHBOARD RESPONSE
    # ==========================================

    return DashboardResponse(
        security_score=security_score,
        active_alerts=active_alerts,
        open_risks=open_risks,
        compliance_score=compliance_avg,

        total_risks=total_risks,
        critical_risks=critical_risks,

        total_controls=total_controls,
        implemented_controls=implemented_controls,
        compliance_gaps=compliance_gaps,

        total_assets=total_assets,
        active_assets=active_assets,
        critical_assets=critical_assets,

        frameworks=frameworks,
    )
