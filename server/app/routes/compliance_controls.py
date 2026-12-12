
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.compliance import Compliance
from app.models.compliance_control import ComplianceControl


router = APIRouter(
    prefix="/compliance/controls",
    tags=["Compliance Controls"]
)


# -----------------------------
# REQUEST SCHEMAS
# -----------------------------

class ControlCreate(BaseModel):
    compliance_id: int
    control_id: str
    control_name: str
    description: Optional[str] = None
    category: Optional[str] = None
    owner: Optional[str] = None
    status: str = "Not Implemented"
    implementation_notes: Optional[str] = None
    target_date: Optional[date] = None


class ControlUpdate(BaseModel):
    control_id: Optional[str] = None
    control_name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    owner: Optional[str] = None
    status: Optional[str] = None
    implementation_notes: Optional[str] = None
    target_date: Optional[date] = None


class ControlResponse(BaseModel):
    id: int
    compliance_id: int
    control_id: str
    control_name: str
    description: Optional[str] = None
    category: Optional[str] = None
    owner: Optional[str] = None
    status: str
    implementation_notes: Optional[str] = None
    target_date: Optional[date] = None

    model_config = ConfigDict(from_attributes=True)


# -----------------------------
# GET ALL CONTROLS
# -----------------------------

@router.get("/", response_model=list[ControlResponse])
def get_controls(
    compliance_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ComplianceControl)

    if compliance_id is not None:
        query = query.filter(
            ComplianceControl.compliance_id == compliance_id
        )

    return query.order_by(ComplianceControl.id.desc()).all()


# -----------------------------
# CREATE CONTROL
# -----------------------------

@router.post("/", response_model=ControlResponse)
def create_control(
    item: ControlCreate,
    db: Session = Depends(get_db)
):
    framework = db.query(Compliance).filter(
        Compliance.id == item.compliance_id
    ).first()

    if not framework:
        raise HTTPException(
            status_code=404,
            detail="Compliance framework not found"
        )

    duplicate = db.query(ComplianceControl).filter(
        ComplianceControl.compliance_id == item.compliance_id,
        ComplianceControl.control_id == item.control_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=400,
            detail="This control ID already exists in this framework"
        )

    control = ComplianceControl(**item.model_dump())

    db.add(control)
    db.commit()
    db.refresh(control)

    return control


# -----------------------------
# UPDATE CONTROL
# -----------------------------

@router.put("/{control_id}", response_model=ControlResponse)
def update_control(
    control_id: int,
    item: ControlUpdate,
    db: Session = Depends(get_db)
):
    control = db.query(ComplianceControl).filter(
        ComplianceControl.id == control_id
    ).first()

    if not control:
        raise HTTPException(
            status_code=404,
            detail="Compliance control not found"
        )

    updates = item.model_dump(exclude_unset=True)

    if "control_id" in updates and updates["control_id"]:
        duplicate = db.query(ComplianceControl).filter(
            ComplianceControl.compliance_id == control.compliance_id,
            ComplianceControl.control_id == updates["control_id"],
            ComplianceControl.id != control_id
        ).first()

        if duplicate:
            raise HTTPException(
                status_code=400,
                detail="This control ID already exists in this framework"
            )

    for key, value in updates.items():
        setattr(control, key, value)

    db.commit()
    db.refresh(control)

    return control


# -----------------------------
# DELETE CONTROL
# -----------------------------

@router.delete("/{control_id}")
def delete_control(
    control_id: int,
    db: Session = Depends(get_db)
):
    control = db.query(ComplianceControl).filter(
        ComplianceControl.id == control_id
    ).first()

    if not control:
        raise HTTPException(
            status_code=404,
            detail="Compliance control not found"
        )

    db.delete(control)
    db.commit()

    return {
        "message": "Compliance control deleted successfully"
    }
