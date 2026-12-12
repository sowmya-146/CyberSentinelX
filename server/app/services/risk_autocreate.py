from datetime import datetime

from sqlalchemy.orm import Session

from app.models import Risk, WazuhAlert, RiskAlertLink
from app.routes.risks import calculate_scores
from app.routes.risk_suggestions import classify, propose_impact

AUTO_MIN_LEVEL = 6
AUTO_ACTOR = "Wazuh Auto"


def auto_link_alert(
    db: Session,
    alert: WazuhAlert,
    min_level: int = AUTO_MIN_LEVEL,
):
    """
    Match one alert to an auto-created Wazuh risk (same category + agent),
    creating the risk if it does not exist yet, and link the alert as
    evidence. Never touches manual risks and never changes the scores of
    an existing risk. Returns (risk, created) or None. Caller commits.
    """
    level = int(alert.level or 0)

    if level < min_level:
        return None

    rule = classify(alert)

    if not rule:
        return None

    agent = alert.agent or "Unknown asset"

    risk = (
        db.query(Risk)
        .filter(
            Risk.source == "Wazuh",
            Risk.category == rule["category"],
            Risk.asset == agent,
            Risk.status != "Closed",
        )
        .order_by(Risk.id.asc())
        .first()
    )

    created = False

    if not risk:
        impact = propose_impact(level)

        data = {
            "title": rule["title"].format(asset=agent),
            "description": (
                f"Created automatically from Wazuh alerts on {agent}. "
                "Review the linked evidence, then confirm the assessment, "
                "owner and treatment plan."
            ),
            "category": rule["category"],
            "asset": agent,
            "threat": rule["threat"],
            "vulnerability": rule["vulnerability"],
            "likelihood": 2,
            "impact": impact,
            "residual_likelihood": 2,
            "residual_impact": impact,
            "owner": "SOC Team",
            "treatment_strategy": "Mitigate",
            "status": "Under Assessment",
        }
        data.update(calculate_scores(data))

        risk = Risk(**data, source="Wazuh")
        db.add(risk)
        db.flush()
        created = True

    already_linked = (
        db.query(RiskAlertLink.id)
        .filter(
            RiskAlertLink.risk_id == risk.id,
            RiskAlertLink.wazuh_alert_id == alert.id,
        )
        .first()
    )

    if not already_linked:
        db.add(
            RiskAlertLink(
                risk_id=risk.id,
                wazuh_alert_id=alert.id,
                linked_by=AUTO_ACTOR,
                notes="Linked automatically by Wazuh rule match",
            )
        )
        risk.wazuh_event_count = (risk.wazuh_event_count or 0) + 1

    risk.last_detected = datetime.now()

    return risk, created