from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.utils.activity_logger import log_activity
from app.database import get_db
from app.models import Compliance
from app.schemas import ComplianceCreate, ComplianceResponse

router = APIRouter(
    prefix="/compliance",
    tags=["Compliance Management"]
)


# ==========================
# Create Compliance
# ==========================

@router.post("/", response_model=ComplianceResponse)
def create_compliance(
    compliance: ComplianceCreate,
    db: Session = Depends(get_db)
):

    new_item = Compliance(
        standard=compliance.standard,
        framework=compliance.framework,
        status=compliance.status,
        compliance_percentage=compliance.compliance_percentage,
        owner=compliance.owner
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    log_activity(
        db=db,
        activity=f"Created Compliance: {new_item.standard}",
        performed_by="Admin",
        module="Compliance",
    )

    return new_item


# ==========================
# Get All Compliance
# ==========================

@router.get("/", response_model=list[ComplianceResponse])
def get_compliance(
    db: Session = Depends(get_db)
):

    return db.query(Compliance).all()


# ==========================
# Update Compliance
# ==========================

@router.put("/{compliance_id}", response_model=ComplianceResponse)
def update_compliance(
    compliance_id: int,
    compliance: ComplianceCreate,
    db: Session = Depends(get_db)
):

    item = db.query(Compliance).filter(
        Compliance.id == compliance_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Compliance record not found"
        )

    item.standard = compliance.standard
    item.framework = compliance.framework
    item.status = compliance.status
    item.compliance_percentage = compliance.compliance_percentage
    item.owner = compliance.owner

    db.commit()
    db.refresh(item)

    log_activity(
        db=db,
        activity=f"Updated Compliance: {item.standard}",
        performed_by="Admin",
        module="Compliance",
    )

    return item


# ==========================
# Delete Compliance
# ==========================

@router.delete("/{compliance_id}")
def delete_compliance(
    compliance_id: int,
    db: Session = Depends(get_db)
):

    item = db.query(Compliance).filter(
        Compliance.id == compliance_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Compliance record not found"
        )
    
    standard = item.standard
    db.delete(item)
    db.commit()
    log_activity(
        db=db,
        activity=f"Deleted Compliance: {standard}",
        performed_by="Admin",
        module="Compliance",
    )

    return {
        "message": "Compliance deleted successfully"
    }