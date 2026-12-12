
from datetime import date, timedelta, datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.audit_readiness import AuditReadiness


router = APIRouter(
    prefix="/compliance/audit-readiness",
    tags=["Audit Readiness"]
)


class ReadinessUpdate(BaseModel):
    target_days: int = Field(default=45, ge=1, le=3650)
    target_date: Optional[date] = None
    status: str = "Preparing"
    notes: Optional[str] = None


class ReadinessResponse(BaseModel):
    id: int
    target_days: int
    target_date: Optional[date] = None
    status: str
    notes: Optional[str] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


@router.get("/", response_model=ReadinessResponse)
def get_readiness(db: Session = Depends(get_db)):

    readiness = db.query(AuditReadiness).first()

    if not readiness:
        readiness = AuditReadiness(
            target_days=45,
            target_date=date.today() + timedelta(days=45),
            status="Preparing",
            notes="Preparing for the next compliance audit."
        )

        db.add(readiness)
        db.commit()
        db.refresh(readiness)

    return readiness


@router.put("/", response_model=ReadinessResponse)
def update_readiness(
    item: ReadinessUpdate,
    db: Session = Depends(get_db)
):

    readiness = db.query(AuditReadiness).first()

    if not readiness:
        readiness = AuditReadiness()

        db.add(readiness)

    readiness.target_days = item.target_days

    readiness.target_date = (
        item.target_date
        if item.target_date is not None
        else date.today() + timedelta(days=item.target_days)
    )

    readiness.status = item.status
    readiness.notes = item.notes
    readiness.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(readiness)

    return readiness
