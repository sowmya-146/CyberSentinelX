from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.models.wazuh_history import WazuhInvestigationHistory
from app.database import get_db
from app.models.wazuh_alert import WazuhAlert
from app.models.activity import Activity
from datetime import datetime
from app.models.risk import Risk
from app.models import Compliance
from app.services.risk_autocreate import auto_link_alert


router = APIRouter(
    prefix="/wazuh",
    tags=["Wazuh"]
)


# =========================================================
# REQUEST MODELS
# =========================================================

class InvestigationNotesRequest(BaseModel):
    notes: str

# =========================================================
# LIVE WAZUH → RISK MAPPING
# =========================================================

def update_risk_from_wazuh(
    db: Session,
    alert: dict,
    rule: dict,
    mitre: dict
):
    """
    Updates an existing Risk when a Wazuh alert
    contains a clearly identifiable risk signal.

    Important:
    We DO NOT create a new Risk for every Wazuh alert.
    """
    # Disabled: alerts are now linked to risks only by user approval
    # (risk_alert_links). Keyword matching on titles was linking
    # unrelated risks, e.g. "%data%" matched "Customer Database".
    return None

    description = str(
        rule.get("description", "")
    ).lower()

    full_log = str(
        alert.get("full_log", "")
    ).lower()

    mitre_ids = mitre.get("id", [])

    if not isinstance(mitre_ids, list):
        mitre_ids = []

    mitre_text = " ".join(
        str(item).lower()
        for item in mitre_ids
    )
    rule_id = str(rule.get("id", ""))
    rule_groups = rule.get("groups", [])
    if not isinstance(rule_groups, list):
        rule_groups = []
    groups_text = " ".join(
        str(group).lower()
        for group in rule_groups
    )


    signal_text = (
        description
        + " "
        + full_log
        + " "
        + mitre_text
        + " "
        + groups_text
    )

    # -----------------------------------------------------
    # Identify the existing risk
    # -----------------------------------------------------

    matched_risk = None

    # Authentication / brute-force signals
    if any(keyword in signal_text for keyword in [
        "brute force",
        "brute-force",
        "failed password",
        "failed login",
        "invalid user",
        "authentication failure",
        "multiple failed",
        "password attack",
        "t1110",
        "t1078"
    ]):

        matched_risk = (
            db.query(Risk)
            .filter(
                Risk.title.ilike("%password%")
            )
            .first()
        )

    # Data breach / leakage signals
    elif any(keyword in signal_text for keyword in [
        "data breach",
        "data leak",
        "data exfiltration",
        "exfiltration",
        "sensitive data stolen",
        "t1041",
        "t1567"
    ]):

        matched_risk = (
            db.query(Risk)
            .filter(
                Risk.title.ilike("%data%")
            )
            .first()
        )

    # -----------------------------------------------------
    # No matching risk = don't create a fake risk
    # -----------------------------------------------------

    if not matched_risk:
        return None

    # -----------------------------------------------------
    # Calculate risk impact from Wazuh level
    # -----------------------------------------------------

    level = rule.get("level", 0)

    try:
        level = int(level)
    except (TypeError, ValueError):
        level = 0

    if level >= 14:
        impact = 20
    elif level >= 12:
        impact = 15
    elif level >= 9:
        impact = 10
    elif level >= 6:
        impact = 5
    else:
        impact = 2

    # -----------------------------------------------------
    # Update existing Risk
    # -----------------------------------------------------

    matched_risk.wazuh_event_count = (
        matched_risk.wazuh_event_count or 0
    ) + 1

    matched_risk.risk_score = min(
        100,
        (matched_risk.risk_score or 0) + impact
    )

    matched_risk.source = "Wazuh"

    matched_risk.last_detected = datetime.now()

    return matched_risk

# =========================================================
# LIVE WAZUH → COMPLIANCE MAPPING
# =========================================================

def update_compliance_from_wazuh(
    db: Session,
    alert: dict,
    rule: dict,
    mitre: dict
):
    """
    Updates an existing Compliance record when a Wazuh
    alert represents a relevant compliance/security signal.

    We do NOT mark every Wazuh alert as a compliance failure.
    """

    description = str(
        rule.get("description", "")
    ).lower()

    full_log = str(
        alert.get("full_log", "")
    ).lower()

    mitre_ids = mitre.get("id", [])

    if not isinstance(mitre_ids, list):
        mitre_ids = []

    mitre_text = " ".join(
        str(item).lower()
        for item in mitre_ids
    )
    rule_id = str(rule.get("id", ""))

    rule_groups = rule.get("groups", [])
    if not isinstance(rule_groups, list):
        rule_groups = []

    groups_text = " ".join(
        str(group).lower()
        for group in rule_groups
    )

    signal_text = (
        description
        + " "
        + full_log
        + " "
        + mitre_text
        + " "
        + groups_text
        + " "
        + rule_id

    )

    matched_compliance = None

    # =====================================================
    # ACCESS CONTROL / AUTHENTICATION
    # =====================================================

    if any(keyword in signal_text for keyword in [
        "brute force",
        "brute-force",
        "failed password",
        "failed login",
        "logon failure",
        "logon failures",
        "invalid user",
        "authentication failure",
        "authentication_failed",
        "multiple failed",
        "password attack",
        "t1110"
    ]):
        matched_risk = db.query(Risk).filter(
            Risk.title.ilike("%password%")
        ).first()

        matched_compliance = (
            db.query(Compliance)
            .filter(
                Compliance.framework.ilike(
                    "%ISO%"
                )
            )
            .first()
        )

    # =====================================================
    # DATA BREACH / EXFILTRATION
    # =====================================================

    elif any(keyword in signal_text for keyword in [
        "data breach",
        "data leak",
        "data exfiltration",
        "exfiltration",
        "sensitive data stolen",
        "t1041",
        "t1567"
    ]):

        matched_compliance = (
            db.query(Compliance)
            .filter(
                Compliance.framework.ilike(
                    "%ISO%"
                )
            )
            .first()
        )

    # =====================================================
    # NO MATCH
    # =====================================================

    if not matched_compliance:
        return None

    # =====================================================
    # UPDATE COMPLIANCE METRICS
    # =====================================================

    matched_compliance.wazuh_event_count = (
        matched_compliance.wazuh_event_count or 0
    ) + 1

    matched_compliance.failed_control_count = (
        matched_compliance.failed_control_count or 0
    ) + 1

    # Reduce compliance percentage based on
    # relevant security events.

    current_percentage = (
        matched_compliance.compliance_percentage or 0
    )

    matched_compliance.compliance_percentage = max(
        0,
        current_percentage - 5
    )

    matched_compliance.status = "Needs Attention"

    matched_compliance.source = "Wazuh"

    matched_compliance.last_detected = str(
        alert.get(
            "timestamp",
            ""
        )
    )

    return matched_compliance

# =========================================================
# RECEIVE WAZUH ALERT
# =========================================================

@router.post("/alert")
async def receive_alert(
    alert: dict,
    db: Session = Depends(get_db)
):

    print("========== WAZUH ALERT RECEIVED ==========")

    print("Alert ID:", alert.get("id"))
    print("Agent:", alert.get("agent"))
    print("Rule:", alert.get("rule"))

    rule = alert.get("rule", {})
    agent = alert.get("agent", {})
    mitre = rule.get("mitre", {})

    try:

        # =====================================================
        # CREATE WAZUH ALERT
        # =====================================================

        new_alert = WazuhAlert(

            alert_id=str(
                alert.get("id", "")
            ),

            timestamp=alert.get(
                "timestamp",
                ""
            ),

            agent=agent.get(
                "name",
                ""
            ),

            rule_id=str(
                rule.get("id", "")
            ),

            level=rule.get(
                "level",
                0
            ),

            description=rule.get(
                "description",
                ""
            ),

            mitre=",".join(
                mitre.get("id", [])
            )
            if isinstance(
                mitre.get("id"),
                list
            )
            else "",

            full_log=str(
                alert.get(
                    "full_log",
                    ""
                )
            ),

            location=str(
                alert.get(
                    "location",
                    ""
                )
            )
        )

        db.add(new_alert)

        # Get database ID before final commit
        db.flush()

        print(
            "========== INSERT SUCCESS =========="
        )

        print(
            "Database ID:",
            new_alert.id
        )

        # =====================================================
        # UPDATE EXISTING RISK
        # =====================================================
        try:
            with db.begin_nested():
                auto_result = auto_link_alert(db, new_alert)

            if auto_result:
                auto_risk, auto_created = auto_result
                print(
                    "========== AUTO RISK ==========",
                    "created" if auto_created else "updated",
                    auto_risk.id,
                    auto_risk.title,
                )
        except Exception as auto_error:
            print("AUTO RISK ERROR:", auto_error)
        matched_risk = update_risk_from_wazuh(
            db=db,
            alert=alert,
            rule=rule,
            mitre=mitre
        )

        if matched_risk:

            print(
                "========== RISK UPDATED =========="
            )

            print(
                "Risk:",
                matched_risk.title
            )

            print(
                "Wazuh Events:",
                matched_risk.wazuh_event_count
            )

            print(
                "Risk Score:",
                matched_risk.risk_score
            )

            print(
                "Source:",
                matched_risk.source
            )

            print(
                "Last Detected:",
                matched_risk.last_detected
            )

        else:

            print(
                "========== NO RISK MAPPING =========="
            )

        # =====================================================
        # UPDATE COMPLIANCE
        # =====================================================

        matched_compliance = update_compliance_from_wazuh(
            db=db,
            alert=alert,
            rule=rule,
            mitre=mitre
        )

        if matched_compliance:
            print(
                "========== COMPLIANCE UPDATED =========="
            )

            print(
                "Standard:",
                matched_compliance.standard
            )

            print(
                "Framework:",
                matched_compliance.framework
            )
            
            print(
                "Wazuh Events:",
                matched_compliance.wazuh_event_count
            )

            print(
                "Failed Controls:",
                matched_compliance.failed_control_count
            )

            print(
                "Compliance:",
                matched_compliance.compliance_percentage,
                "%"
            )

            print(
                "Status:",
                matched_compliance.status
            )

            print(
                "Source:",
                matched_compliance.source
            )

        else:

            print(
                "========== NO COMPLIANCE MAPPING =========="
            )

        # =====================================================
        # FINAL COMMIT
        # =====================================================

        db.commit()

        print(
            "========== COMMIT SUCCESS =========="
        )

        return {
            "status": "received",
            "database_id": new_alert.id
        }

    except Exception as e:

        print(
            "========== DATABASE ERROR =========="
        )

        print(
            type(e).__name__
        )

        print(
            str(e)
        )

        db.rollback()

        return {
            "status": "database_error",
            "error": str(e)
        }
# =========================================================
# GET WAZUH ALERTS
# =========================================================

@router.get("/alerts")
def get_wazuh_alerts(
    db: Session = Depends(get_db)
):

    alerts = (
        db.query(WazuhAlert)
        .order_by(
            WazuhAlert.id.desc()
        )
        .limit(100)
        .all()
    )

    return alerts


# =========================================================
# UPDATE INVESTIGATION STATUS
# =========================================================

@router.put("/alert/{alert_id}/status")
def update_investigation_status(
    alert_id: int,
    status: str,
    db: Session = Depends(get_db)
):

    alert = (
        db.query(WazuhAlert)
        .filter(
            WazuhAlert.id == alert_id
        )
        .first()
    )

    if not alert:

        raise HTTPException(
            status_code=404,
            detail="Wazuh alert not found"
        )

    allowed_statuses = [
        "New",
        "Investigating",
        "Resolved",
        "False Positive"
    ]

    if status not in allowed_statuses:

        raise HTTPException(
            status_code=400,
            detail="Invalid investigation status"
        )

    old_status = alert.investigation_status

    alert.investigation_status = status

    history = WazuhInvestigationHistory(

        alert_id=alert.id,

        action="Status Changed",

        old_status=old_status,

        new_status=status,

        performed_by="Analyst"
    )

    db.add(history)
    activity = Activity(
      activity=f"Updated Wazuh Alert Status: {old_status} → {status}",
      performed_by="Analyst",
      module="Wazuh Security Monitoring"
    )

    db.add(activity)

    db.commit()

    db.refresh(alert)

    return {
        "status": "updated",

        "alert_id": alert.id,

        "investigation_status":
            alert.investigation_status
    }


# =========================================================
# UPDATE INVESTIGATION NOTES
# =========================================================

@router.put("/alert/{alert_id}/notes")
def update_investigation_notes(
    alert_id: int,
    request: InvestigationNotesRequest,
    db: Session = Depends(get_db)
):

    alert = (
        db.query(WazuhAlert)
        .filter(
            WazuhAlert.id == alert_id
        )
        .first()
    )

    if not alert:

        raise HTTPException(
            status_code=404,
            detail="Wazuh alert not found"
        )

    alert.investigation_notes = request.notes

    history = WazuhInvestigationHistory(

        alert_id=alert.id,

        action="Investigation Notes Updated",

        old_status=alert.investigation_status,

        new_status=alert.investigation_status,

        notes=request.notes,

        performed_by="Analyst"
    )

    db.add(history)
    activity = Activity(
      activity="Updated Wazuh Investigation Notes",
      performed_by="Analyst",
      module="Wazuh Security Monitoring"
    )

    db.add(activity)

    db.commit()

    db.refresh(alert)

    return {
        "status": "updated",

        "alert_id": alert.id,

        "investigation_notes":
            alert.investigation_notes
    }

@router.get("/alert/{alert_id}/history")
def get_investigation_history(
    alert_id: int,
    db: Session = Depends(get_db)
):

    history = (
        db.query(
            WazuhInvestigationHistory
        )
        .filter(
            WazuhInvestigationHistory.alert_id
            == alert_id
        )
        .order_by(
            WazuhInvestigationHistory.id.desc()
        )
        .all()
    )

    return history

@router.put("/alert/{alert_id}/assign")
def assign_wazuh_alert(
    alert_id: int,
    assigned_to: str,
    db: Session = Depends(get_db)
):

    alert = (
        db.query(WazuhAlert)
        .filter(WazuhAlert.id == alert_id)
        .first()
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Wazuh alert not found"
        )

    allowed_analysts = [
        "Unassigned",
        "SOC Analyst",
        "Senior SOC Analyst",
        "Incident Response Team",
        "SOC Manager",
        "GRC Analyst"
    ]

    if assigned_to not in allowed_analysts:
        raise HTTPException(
            status_code=400,
            detail="Invalid analyst"
        )

    old_assignee = alert.assigned_to

    alert.assigned_to = assigned_to

    history = WazuhInvestigationHistory(
        alert_id=alert.id,
        action="Analyst Assigned",
        old_status=old_assignee,
        new_status=assigned_to,
        performed_by="Admin"
    )

    db.add(history)
    activity = Activity(
      activity=f"Assigned Wazuh Alert to: {assigned_to}",
      performed_by="Admin",
      module="Wazuh Security Monitoring"
    )

    db.add(activity)
    db.commit()
    db.refresh(alert)

    return {
        "status": "updated",
        "alert_id": alert.id,
        "assigned_to": alert.assigned_to
    }