from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Risk, WazuhAlert, AIAnalysis, RiskAlertLink
from app.utils.activity_logger import log_activity


router = APIRouter(
    prefix="/risk-intelligence",
    tags=["Risk Intelligence"],
)

# No authentication exists on the risk/Wazuh routes yet, so the
# existing pattern of a fixed actor name is followed here.
ACTOR = "Admin"


# =========================================================
# REQUEST MODELS
# =========================================================

class LinkAlertRequest(BaseModel):
    wazuh_alert_id: int
    notes: str | None = Field(default=None, max_length=2000)


# =========================================================
# HELPERS
# =========================================================

def severity_label(level) -> str:
    value = int(level or 0)
    if value >= 12:
        return "Critical"
    if value >= 9:
        return "High"
    if value >= 6:
        return "Medium"
    return "Low"


def parse_timestamp(value):
    """
    WazuhAlert.timestamp is stored as a string, e.g.
    2026-11-12T10:15:30.123+0000. Convert it to an aware datetime
    so the latest detection can be calculated. Returns None if
    the string cannot be parsed.
    """
    if not value:
        return None

    text = str(value).strip()

    try:
        if text.endswith("Z"):
            text = text[:-1] + "+00:00"
        elif (
            len(text) > 5
            and text[-5] in "+-"
            and text[-4:].isdigit()
        ):
            text = f"{text[:-2]}:{text[-2:]}"

        parsed = datetime.fromisoformat(text)
    except ValueError:
        return None

    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)

    return parsed


def alert_summary(alert: WazuhAlert) -> dict:
    return {
        "id": alert.id,
        "alert_id": alert.alert_id,
        "timestamp": alert.timestamp,
        "agent": alert.agent,
        "rule_id": alert.rule_id,
        "level": alert.level,
        "severity": severity_label(alert.level),
        "description": alert.description,
        "mitre": alert.mitre,
        "location": alert.location,
        "investigation_status": alert.investigation_status or "New",
        "assigned_to": alert.assigned_to or "Unassigned",
    }


def alert_evidence(alert: WazuhAlert) -> dict:
    data = alert_summary(alert)
    data["full_log"] = alert.full_log
    data["investigation_notes"] = alert.investigation_notes
    return data


def ai_to_dict(analysis: AIAnalysis | None):
    if not analysis:
        return None

    return {
        "id": analysis.id,
        "threat_summary": analysis.threat_summary,
        "risk_level": analysis.risk_level,
        "attack_type": analysis.attack_type,
        "mitre_technique": analysis.mitre_technique,
        "impact": analysis.impact,
        "recommendations": analysis.recommendations,
        "confidence": analysis.confidence,
    }


def build_monitoring(risk: Risk, alerts: list[WazuhAlert]) -> dict:
    """
    Evidence summary for one risk, calculated from its linked alerts.

    Alerts marked "False Positive" still count as linked, but are
    excluded from the highest level, latest detection and the
    reassessment advice, because they are not real evidence.

    This is advisory only. Nothing here changes a risk assessment.
    """
    total = len(alerts)

    active = [
        a for a in alerts
        if (a.investigation_status or "New") != "False Positive"
    ]

    highest_level = max((a.level or 0 for a in active), default=None)

    dated = [
        (parse_timestamp(a.timestamp), a)
        for a in active
    ]
    dated = [(when, a) for when, a in dated if when]

    latest = max(dated, key=lambda item: item[0]) if dated else None

    unresolved = [
        a for a in active
        if (a.investigation_status or "New") in ("New", "Investigating")
    ]

    advice = []

    if active:
        if highest_level >= 12 and (risk.likelihood or 0) <= 3:
            advice.append(
                f"A linked alert has level {highest_level} "
                f"({severity_label(highest_level)}), but inherent "
                f"likelihood is {risk.likelihood}. Consider reviewing "
                "the likelihood rating."
            )

        if len(active) >= 5 and (risk.residual_likelihood or 0) <= 2:
            advice.append(
                f"{len(active)} alerts are linked as evidence, but "
                f"residual likelihood is {risk.residual_likelihood}. "
                "Check whether existing controls are working as assumed."
            )

        if unresolved and risk.status in ("Closed", "Accepted"):
            advice.append(
                f"The risk is '{risk.status}', but {len(unresolved)} "
                "linked alert(s) are still New or Investigating. "
                "Consider reviewing the risk status."
            )
    elif total > 0:
        advice.append(
            "All linked alerts are marked False Positive. Consider "
            "whether these links still support this risk."
        )

    return {
        "linked_alert_count": total,
        "active_alert_count": len(active),
        "unresolved_alert_count": len(unresolved),
        "highest_alert_level": highest_level,
        "highest_alert_severity": (
            severity_label(highest_level)
            if highest_level is not None
            else None
        ),
        "latest_detection": latest[1].timestamp if latest else None,
        "latest_detection_alert_id": latest[1].id if latest else None,
        "reassessment": {
            "advisory_only": True,
            "items": advice,
        },
    }


def get_risk_or_404(db: Session, risk_id: int) -> Risk:
    risk = db.get(Risk, risk_id)

    if not risk:
        raise HTTPException(status_code=404, detail="Risk not found")

    return risk


def alerts_for_risk(db: Session, risk_id: int) -> list[WazuhAlert]:
    return (
        db.query(WazuhAlert)
        .join(
            RiskAlertLink,
            RiskAlertLink.wazuh_alert_id == WazuhAlert.id,
        )
        .filter(RiskAlertLink.risk_id == risk_id)
        .all()
    )


# =========================================================
# ALERTS AVAILABLE FOR LINKING
# =========================================================

@router.get("/alerts")
def list_alerts_with_links(
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    """
    Wazuh alerts from the existing wazuh_alerts table, newest first,
    each with the ids of the risks it is already linked to.
    """
    alerts = (
        db.query(WazuhAlert)
        .order_by(WazuhAlert.id.desc())
        .limit(limit)
        .all()
    )

    alert_ids = [a.id for a in alerts]

    links = []
    if alert_ids:
        links = (
            db.query(RiskAlertLink)
            .filter(RiskAlertLink.wazuh_alert_id.in_(alert_ids))
            .all()
        )

    linked = {}
    for link in links:
        linked.setdefault(link.wazuh_alert_id, []).append(link.risk_id)

    result = []
    for alert in alerts:
        item = alert_summary(alert)
        item["linked_risk_ids"] = linked.get(alert.id, [])
        result.append(item)

    return result


# =========================================================
# MONITORING SUMMARY (ALL RISKS)
# =========================================================

@router.get("/summary")
def monitoring_summary(db: Session = Depends(get_db)):
    """
    Per-risk monitoring figures, calculated from risk_alert_links.
    Risks with no linked alerts are included with zero counts, so the
    Risk Register works the same when Wazuh has sent nothing.
    """
    risks = db.query(Risk).all()

    rows = (
        db.query(RiskAlertLink.risk_id, WazuhAlert)
        .join(
            WazuhAlert,
            WazuhAlert.id == RiskAlertLink.wazuh_alert_id,
        )
        .all()
    )

    grouped = {}
    for risk_id, alert in rows:
        grouped.setdefault(risk_id, []).append(alert)

    return [
        {
            "risk_id": risk.id,
            **build_monitoring(risk, grouped.get(risk.id, [])),
        }
        for risk in risks
    ]


# =========================================================
# LINKED ALERTS FOR ONE RISK
# =========================================================

@router.get("/risks/{risk_id}/alerts")
def get_linked_alerts(
    risk_id: int,
    db: Session = Depends(get_db),
):
    risk = get_risk_or_404(db, risk_id)

    rows = (
        db.query(RiskAlertLink, WazuhAlert)
        .join(
            WazuhAlert,
            WazuhAlert.id == RiskAlertLink.wazuh_alert_id,
        )
        .filter(RiskAlertLink.risk_id == risk_id)
        .order_by(RiskAlertLink.linked_at.desc())
        .all()
    )

    alert_ids = [alert.id for _, alert in rows]

    analyses = {}
    if alert_ids:
        found = (
            db.query(AIAnalysis)
            .filter(AIAnalysis.alert_id.in_(alert_ids))
            .order_by(AIAnalysis.id.asc())
            .all()
        )
        # Ascending order, so the newest analysis per alert wins.
        for analysis in found:
            analyses[analysis.alert_id] = analysis

    return {
        "risk_id": risk.id,
        "monitoring": build_monitoring(
            risk,
            [alert for _, alert in rows],
        ),
        "linked_alerts": [
            {
                "link_id": link.id,
                "linked_at": link.linked_at,
                "linked_by": link.linked_by,
                "notes": link.notes,
                "alert": alert_evidence(alert),
                "ai_analysis": ai_to_dict(analyses.get(alert.id)),
            }
            for link, alert in rows
        ],
    }


# =========================================================
# RISKS LINKED TO ONE ALERT
# =========================================================

@router.get("/alerts/{wazuh_alert_id}/risks")
def get_risks_for_alert(
    wazuh_alert_id: int,
    db: Session = Depends(get_db),
):
    alert = db.get(WazuhAlert, wazuh_alert_id)

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Wazuh alert not found",
        )

    rows = (
        db.query(RiskAlertLink, Risk)
        .join(Risk, Risk.id == RiskAlertLink.risk_id)
        .filter(RiskAlertLink.wazuh_alert_id == wazuh_alert_id)
        .all()
    )

    return [
        {
            "link_id": link.id,
            "risk_id": risk.id,
            "title": risk.title,
            "severity": risk.severity,
            "status": risk.status,
            "linked_at": link.linked_at,
            "notes": link.notes,
        }
        for link, risk in rows
    ]


# =========================================================
# LINK AN ALERT TO A RISK
# =========================================================

@router.post("/risks/{risk_id}/alerts")
def link_alert(
    risk_id: int,
    request: LinkAlertRequest,
    db: Session = Depends(get_db),
):
    risk = get_risk_or_404(db, risk_id)

    alert = db.get(WazuhAlert, request.wazuh_alert_id)

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Wazuh alert not found",
        )

    existing = (
        db.query(RiskAlertLink)
        .filter(
            RiskAlertLink.risk_id == risk_id,
            RiskAlertLink.wazuh_alert_id == alert.id,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="This alert is already linked to this risk",
        )

    link = RiskAlertLink(
        risk_id=risk_id,
        wazuh_alert_id=alert.id,
        linked_by=ACTOR,
        notes=(request.notes or "").strip() or None,
    )

    db.add(link)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This alert is already linked to this risk",
        )

    db.refresh(link)

    log_activity(
        db=db,
        activity=(
            f"Linked Wazuh alert #{alert.id} (rule {alert.rule_id}) "
            f"to Risk: {risk.title}"
        ),
        performed_by=ACTOR,
        module="Risk Register",
    )

    return {
        "status": "linked",
        "link_id": link.id,
        "risk_id": risk.id,
        "wazuh_alert_id": alert.id,
        "monitoring": build_monitoring(
            risk,
            alerts_for_risk(db, risk_id),
        ),
    }


# =========================================================
# UNLINK AN ALERT FROM A RISK
# =========================================================

@router.delete("/risks/{risk_id}/alerts/{wazuh_alert_id}")
def unlink_alert(
    risk_id: int,
    wazuh_alert_id: int,
    db: Session = Depends(get_db),
):
    risk = get_risk_or_404(db, risk_id)

    link = (
        db.query(RiskAlertLink)
        .filter(
            RiskAlertLink.risk_id == risk_id,
            RiskAlertLink.wazuh_alert_id == wazuh_alert_id,
        )
        .first()
    )

    if not link:
        raise HTTPException(
            status_code=404,
            detail="This alert is not linked to this risk",
        )

    db.delete(link)
    db.commit()

    log_activity(
        db=db,
        activity=(
            f"Unlinked Wazuh alert #{wazuh_alert_id} "
            f"from Risk: {risk.title}"
        ),
        performed_by=ACTOR,
        module="Risk Register",
    )

    return {
        "status": "unlinked",
        "risk_id": risk_id,
        "wazuh_alert_id": wazuh_alert_id,
        "monitoring": build_monitoring(
            risk,
            alerts_for_risk(db, risk_id),
        ),
    }