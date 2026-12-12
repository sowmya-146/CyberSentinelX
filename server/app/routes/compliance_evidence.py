
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.compliance_control import ComplianceControl
from app.models.compliance_evidence import ComplianceEvidence


router = APIRouter(
    prefix="/compliance/evidence",
    tags=["Compliance Evidence"]
)


# -----------------------------
# SCHEMAS
# -----------------------------

class EvidenceCreate(BaseModel):
    control_id: int
    evidence_name: str
    evidence_type: str
    description: Optional[str] = None
    file_reference: Optional[str] = None
    uploaded_by: str
    status: str = "Pending Review"


class EvidenceUpdate(BaseModel):
    evidence_name: Optional[str] = None
    evidence_type: Optional[str] = None
    description: Optional[str] = None
    file_reference: Optional[str] = None
    status: Optional[str] = None


class EvidenceResponse(BaseModel):
    id: int
    control_id: int
    evidence_name: str
    evidence_type: str
    description: Optional[str] = None
    file_reference: Optional[str] = None
    uploaded_by: str
    uploaded_at: Optional[datetime] = None
    status: str

    model_config = ConfigDict(from_attributes=True)


# -----------------------------
# GET EVIDENCE
# -----------------------------

@router.get("/", response_model=list[EvidenceResponse])
def get_evidence(
    control_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ComplianceEvidence)

    if control_id is not None:
        query = query.filter(
            ComplianceEvidence.control_id == control_id
        )

    return query.order_by(
        ComplianceEvidence.id.desc()
    ).all()


# -----------------------------
# CREATE EVIDENCE
# -----------------------------

@router.post("/", response_model=EvidenceResponse)
def create_evidence(
    item: EvidenceCreate,
    db: Session = Depends(get_db)
):
    control = db.query(ComplianceControl).filter(
        ComplianceControl.id == item.control_id
    ).first()

    if not control:
        raise HTTPException(
            status_code=404,
            detail="Compliance control not found"
        )

    evidence = ComplianceEvidence(**item.model_dump())

    db.add(evidence)
    db.commit()
    db.refresh(evidence)

    return evidence


# -----------------------------
# UPDATE EVIDENCE
# -----------------------------

@router.put("/{evidence_id}", response_model=EvidenceResponse)
def update_evidence(
    evidence_id: int,
    item: EvidenceUpdate,
    db: Session = Depends(get_db)
):
    evidence = db.query(ComplianceEvidence).filter(
        ComplianceEvidence.id == evidence_id
    ).first()

    if not evidence:
        raise HTTPException(
            status_code=404,
            detail="Evidence not found"
        )

    updates = item.model_dump(exclude_unset=True)

    for key, value in updates.items():
        setattr(evidence, key, value)

    db.commit()
    db.refresh(evidence)

    return evidence


# -----------------------------
# DELETE EVIDENCE
# -----------------------------

@router.delete("/{evidence_id}")
def delete_evidence(
    evidence_id: int,
    db: Session = Depends(get_db)
):
    evidence = db.query(ComplianceEvidence).filter(
        ComplianceEvidence.id == evidence_id
    ).first()

    if not evidence:
        raise HTTPException(
            status_code=404,
            detail="Evidence not found"
        )

    db.delete(evidence)
    db.commit()

    return {
        "message": "Evidence deleted successfully"
    }
