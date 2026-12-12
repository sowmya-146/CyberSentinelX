from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import WazuhAlert, RiskAlertLink
from app.services.risk_autocreate import auto_link_alert, AUTO_MIN_LEVEL, AUTO_ACTOR
from app.utils.activity_logger import log_activity

router = APIRouter(
    prefix="/risk-intelligence/auto",
    tags=["Risk Auto-Detection"],
)


@router.post("/backfill")
def backfill(
    min_level: int = Query(AUTO_MIN_LEVEL, ge=0, le=15),
    db: Session = Depends(get_db),
):
    linked_ids = {
        row[0] for row in db.query(RiskAlertLink.wazuh_alert_id).all()
    }

    alerts = (
        db.query(WazuhAlert)
        .filter(WazuhAlert.level >= min_level)
        .order_by(WazuhAlert.id.asc())
        .all()
    )

    created = 0
    linked = 0

    for alert in alerts:
        if alert.id in linked_ids:
            continue

        if (alert.investigation_status or "New") in ("False Positive", "Resolved"):
            continue

        result = auto_link_alert(db, alert, min_level)

        if not result:
            continue

        _, was_created = result
        linked += 1
        created += int(was_created)

    db.commit()

    log_activity(
        db=db,
        activity=f"Auto-detection backfill: {created} risk(s) created, {linked} alert(s) linked",
        performed_by=AUTO_ACTOR,
        module="Risk Register",
    )

    return {
        "min_level": min_level,
        "alerts_examined": len(alerts),
        "risks_created": created,
        "alerts_linked": linked,
    }