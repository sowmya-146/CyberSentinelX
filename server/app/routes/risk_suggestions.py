import re
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Risk, WazuhAlert, RiskAlertLink
from app.schemas import RiskCreate
from app.routes.risks import calculate_scores
from app.routes.risk_intelligence import (
    ACTOR,
    severity_label,
    parse_timestamp,
)
from app.utils.activity_logger import log_activity


router = APIRouter(
    prefix="/risk-intelligence/suggestions",
    tags=["Risk Suggestions"],
)


# =========================================================
# RULES
# Checked in order; the first matching rule wins.
# Keywords are matched against alert description + MITRE ids.
# =========================================================

RULES = [
    {
        "key": "malware",
        "category": "Endpoint Security",
        "title": "Malware infection on {asset}",
        "threat": "Malware or malicious software execution",
        "vulnerability": "Insufficient endpoint protection or monitoring",
        "keywords": [
            "malware", "virus", "trojan", "rootkit",
            "ransomware", "backdoor", "cryptominer",
            "webshell", "web shell",
        ],
    },
    {
        "key": "privilege",
        "category": "Privileged Access",
        "title": "Privilege escalation on {asset}",
        "threat": "Unauthorized elevation of privileges",
        "vulnerability": "Weak privileged access controls",
        "keywords": [
            "privilege escalation", "privilege elevation",
            "sudo", "t1548", "t1068", "t1134",
        ],
    },
    {
        "key": "exfiltration",
        "category": "Data Confidentiality",
        "title": "Possible data exfiltration from {asset}",
        "threat": "Unauthorized transfer or leakage of data",
        "vulnerability": "Insufficient data loss prevention controls",
        "keywords": [
            "exfiltration", "data leak", "data breach",
            "t1041", "t1048", "t1567",
        ],
    },
    {
        "key": "integrity",
        "category": "Data Integrity",
        "title": "Unauthorized file changes on {asset}",
        "threat": "Unauthorized modification of files or configuration",
        "vulnerability": "Insufficient change control and file monitoring",
        "keywords": [
            "integrity checksum", "file added to the system",
            "file deleted", "file modified", "syscheck", "t1565",
        ],
    },
    {
        "key": "network",
        "category": "Network Security",
        "title": "Suspicious network activity on {asset}",
        "threat": "Network scanning, intrusion or denial of service",
        "vulnerability": "Insufficient network segmentation and filtering",
        "keywords": [
            "port scan", "portscan", "network scan", "nmap",
            "denial of service", "ddos", "reverse shell",
            "suspicious connection", "t1046", "t1498", "t1499",
        ],
    },
    {
        "key": "access",
        "category": "Access Control",
        "title": "Suspicious authentication activity on {asset}",
        "threat": "Brute-force or unauthorized access attempts",
        "vulnerability": "Weak authentication controls",
        "keywords": [
            "brute force", "brute-force", "authentication fail",
            "authentication_fail", "login fail", "logon fail",
            "failed password", "failed login", "non-existent user",
            "invalid user", "multiple failed", "password attack",
            "t1110", "t1078",
        ],
    },
]

for _rule in RULES:
    _rule["pattern"] = re.compile(
        r"\b(?:"
        + "|".join(re.escape(k) for k in _rule["keywords"])
        + ")"
    )


def classify(alert: WazuhAlert):
    text = f"{alert.description or ''} {alert.mitre or ''}".lower()

    for rule in RULES:
        if rule["pattern"].search(text):
            return rule

    return None


# =========================================================
# HELPERS
# =========================================================

def propose_impact(highest_level: int) -> int:
    if highest_level >= 14:
        return 5
    if highest_level >= 12:
        return 4
    if highest_level >= 9:
        return 3
    if highest_level >= 6:
        return 2
    return 1


def propose_likelihood(count: int) -> int:
    if count >= 20:
        return 5
    if count >= 10:
        return 4
    if count >= 3:
        return 3
    return 2


def category_matches(risk_category: str | None, rule_category: str) -> bool:
    a = (risk_category or "").strip().lower()
    b = rule_category.lower()

    return bool(a) and (a == b or a in b or b in a)


# =========================================================
# GET SUGGESTIONS
# =========================================================

@router.get("")
def get_suggestions(
    min_level: int = Query(5, ge=0, le=15),
    limit: int = Query(500, ge=1, le=2000),
    db: Session = Depends(get_db),
):
    """
    Suggested risks derived from recent Wazuh alerts. Read-only:
    nothing is created or linked until a suggestion is approved.
    """
    linked_alert_ids = {
        row[0]
        for row in db.query(RiskAlertLink.wazuh_alert_id).all()
    }

    alerts = (
        db.query(WazuhAlert)
        .filter(WazuhAlert.level >= min_level)
        .order_by(WazuhAlert.id.desc())
        .limit(limit)
        .all()
    )

    groups = {}

    for alert in alerts:
        if alert.id in linked_alert_ids:
            continue

        if (alert.investigation_status or "New") in (
            "False Positive",
            "Resolved",
        ):
            continue

        rule = classify(alert)

        if not rule:
            continue

        agent = alert.agent or "Unknown asset"

        groups.setdefault((rule["key"], agent), {
            "rule": rule,
            "agent": agent,
            "alerts": [],
        })["alerts"].append(alert)

    risks = db.query(Risk).all()

    suggestions = []

    for (key, agent), group in groups.items():
        rule = group["rule"]
        grouped = group["alerts"]

        highest = max((a.level or 0) for a in grouped)
        count = len(grouped)

        dated = [
            (parse_timestamp(a.timestamp), a)
            for a in grouped
        ]
        dated = [(when, a) for when, a in dated if when]
        latest = max(dated, key=lambda item: item[0])[1] if dated else None

        descriptions = []
        for a in grouped:
            text = (a.description or "").strip()
            if text and text not in descriptions:
                descriptions.append(text)

        likelihood = propose_likelihood(count)
        impact = propose_impact(highest)

        suggestions.append({
            "suggestion_id": f"{key}:{agent}",
            "advisory_only": True,
            "category": rule["category"],
            "asset": agent,
            "title": rule["title"].format(asset=agent),
            "threat": rule["threat"],
            "vulnerability": rule["vulnerability"],
            "description": (
                f"{count} Wazuh alert(s) on {agent} indicate possible "
                f"{rule['category'].lower()} exposure. "
                f"Highest alert level: {highest}."
            ),
            "proposed_likelihood": likelihood,
            "proposed_impact": impact,
            "proposed_basis": (
                f"Likelihood from alert count ({count}); impact from "
                f"highest alert level ({highest}). Review before approving."
            ),
            "alert_count": count,
            "highest_alert_level": highest,
            "highest_alert_severity": severity_label(highest),
            "latest_detection": latest.timestamp if latest else None,
            "sample_descriptions": descriptions[:3],
            "alert_ids": [a.id for a in grouped][:200],
            "matching_risks": [
                {
                    "id": r.id,
                    "title": r.title,
                    "category": r.category,
                    "asset": r.asset,
                    "severity": r.severity,
                }
                for r in risks
                if category_matches(r.category, rule["category"])
            ],
        })

    suggestions.sort(
        key=lambda s: (s["highest_alert_level"], s["alert_count"]),
        reverse=True,
    )

    return {
        "min_level": min_level,
        "alerts_examined": len(alerts),
        "suggestion_count": len(suggestions),
        "suggestions": suggestions,
    }


# =========================================================
# APPROVE A SUGGESTION (user decision)
# =========================================================

class ApproveSuggestionRequest(RiskCreate):
    """
    A full risk, exactly as the user reviewed and edited it, plus the
    alerts to attach as evidence. Reuses RiskCreate validation.
    """
    alert_ids: list[int] = Field(default_factory=list, max_length=200)


@router.post("/approve")
def approve_suggestion(
    request: ApproveSuggestionRequest,
    db: Session = Depends(get_db),
):
    alert_ids = sorted(set(request.alert_ids))

    if not alert_ids:
        raise HTTPException(
            status_code=400,
            detail="At least one alert is required as evidence",
        )

    alerts = (
        db.query(WazuhAlert)
        .filter(WazuhAlert.id.in_(alert_ids))
        .all()
    )

    if len(alerts) != len(alert_ids):
        raise HTTPException(
            status_code=404,
            detail="One or more Wazuh alerts were not found",
        )

    data = request.model_dump(exclude={"alert_ids"})
    data.update(calculate_scores(data))

    risk = Risk(**data, source="Wazuh")

    db.add(risk)
    db.flush()

    for alert in alerts:
        db.add(
            RiskAlertLink(
                risk_id=risk.id,
                wazuh_alert_id=alert.id,
                linked_by=ACTOR,
                notes="Linked when this risk was approved from a Wazuh suggestion",
            )
        )

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not link alerts to the new risk",
        )

    db.refresh(risk)

    log_activity(
        db=db,
        activity=(
            f"Created Risk from Wazuh suggestion: {risk.title} "
            f"({len(alerts)} alert(s) linked)"
        ),
        performed_by=ACTOR,
        module="Risk Register",
    )

    return {
        "status": "created",
        "risk_id": risk.id,
        "title": risk.title,
        "linked_alert_count": len(alerts),
    }