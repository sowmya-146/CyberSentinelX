from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Risk
from app.schemas import RiskCreate, RiskResponse
from app.utils.activity_logger import log_activity


router = APIRouter(
    prefix="/risks",
    tags=["Risk Management"]
)


# ==========================
# Risk Scoring
# ==========================

def calculate_severity(score: int) -> str:
    if score <= 4:
        return "Low"
    elif score <= 9:
        return "Medium"
    elif score <= 16:
        return "High"
    return "Critical"


def calculate_scores(risk_data: dict) -> dict:
    likelihood = risk_data["likelihood"]
    impact = risk_data["impact"]

    residual_likelihood = risk_data["residual_likelihood"]
    residual_impact = risk_data["residual_impact"]

    inherent_score = likelihood * impact
    residual_score = residual_likelihood * residual_impact

    return {
        "inherent_score": inherent_score,
        "residual_score": residual_score,
        "severity": calculate_severity(inherent_score)
    }


# ==========================
# Create Risk
# ==========================

@router.post("/", response_model=RiskResponse)
def create_risk(
    risk: RiskCreate,
    db: Session = Depends(get_db)
):
    risk_data = risk.model_dump()

    calculated = calculate_scores(risk_data)
    risk_data.update(calculated)

    new_risk = Risk(**risk_data)

    db.add(new_risk)
    db.commit()
    db.refresh(new_risk)

    log_activity(
        db=db,
        activity=f"Created Risk: {new_risk.title}",
        performed_by="Admin",
        module="Risk Register",
    )

    return new_risk


# ==========================
# Get All Risks
# ==========================

@router.get("/", response_model=list[RiskResponse])
def get_risks(
    db: Session = Depends(get_db)
):
    return db.query(Risk).order_by(Risk.id.desc()).all()


# ==========================
# Get Risk by ID
# ==========================

@router.get("/{risk_id}", response_model=RiskResponse)
def get_risk(
    risk_id: int,
    db: Session = Depends(get_db)
):
    db_risk = db.query(Risk).filter(
        Risk.id == risk_id
    ).first()

    if not db_risk:
        raise HTTPException(
            status_code=404,
            detail="Risk not found"
        )

    return db_risk


# ==========================
# Update Risk
# ==========================

@router.put("/{risk_id}", response_model=RiskResponse)
def update_risk(
    risk_id: int,
    risk: RiskCreate,
    db: Session = Depends(get_db)
):
    db_risk = db.query(Risk).filter(
        Risk.id == risk_id
    ).first()

    if not db_risk:
        raise HTTPException(
            status_code=404,
            detail="Risk not found"
        )

    # Only update fields actually supplied by the client.
    # This prevents older frontend requests from resetting
    # treatment status or other fields to schema defaults.
    risk_data = risk.model_dump(exclude_unset=True)

    for field, value in risk_data.items():
        setattr(db_risk, field, value)

    # Calculate scores using the final stored assessment values.
    calculated = calculate_scores({
        "likelihood": db_risk.likelihood,
        "impact": db_risk.impact,
        "residual_likelihood": db_risk.residual_likelihood,
        "residual_impact": db_risk.residual_impact
    })

    db_risk.inherent_score = calculated["inherent_score"]
    db_risk.residual_score = calculated["residual_score"]
    db_risk.severity = calculated["severity"]

    db.commit()
    db.refresh(db_risk)

    log_activity(
        db=db,
        activity=f"Updated Risk: {db_risk.title}",
        performed_by="Admin",
        module="Risk Register",
    )

    return db_risk


# ==========================
# Delete Risk
# ==========================

@router.delete("/{risk_id}")
def delete_risk(
    risk_id: int,
    db: Session = Depends(get_db)
):
    db_risk = db.query(Risk).filter(
        Risk.id == risk_id
    ).first()

    if not db_risk:
        raise HTTPException(
            status_code=404,
            detail="Risk not found"
        )

    risk_title = db_risk.title

    db.delete(db_risk)
    db.commit()

    log_activity(
        db=db,
        activity=f"Deleted Risk: {risk_title}",
        performed_by="Admin",
        module="Risk Register",
    )

    return {
        "message": "Risk deleted successfully"
    }