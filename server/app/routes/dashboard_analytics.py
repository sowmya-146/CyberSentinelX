from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db

from app.models import (
    Risk,
    SecurityEvent,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard Analytics"],
)


@router.get("/analytics")
def dashboard_analytics(db: Session = Depends(get_db)):

    # ==========================================
    # RISK SEVERITY DISTRIBUTION
    # ==========================================

    risk_summary = (
        db.query(
            Risk.severity,
            func.count(Risk.id)
        )
        .group_by(Risk.severity)
        .all()
    )

    # ==========================================
    # SECURITY ALERT SEVERITY DISTRIBUTION
    # ==========================================

    event_summary = (
        db.query(
            SecurityEvent.severity,
            func.count(SecurityEvent.id)
        )
        .group_by(SecurityEvent.severity)
        .all()
    )

    return {
        "risk_distribution": [
            {
                "name": str(severity or "Unknown"),
                "value": count,
            }
            for severity, count in risk_summary
        ],

        "event_distribution": [
            {
                "name": str(severity or "Unknown"),
                "value": count,
            }
            for severity, count in event_summary
        ],
    }