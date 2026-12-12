from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AuditLog
from app.schemas import AuditLogCreate, AuditLogResponse

router = APIRouter(
    prefix="/audit",
    tags=["Audit Logs"]
)


# ==========================
# Get All Logs
# ==========================

@router.get("/", response_model=list[AuditLogResponse])
def get_logs(db: Session = Depends(get_db)):
    return db.query(AuditLog).order_by(AuditLog.id.desc()).all()


# ==========================
# Create Log
# ==========================

@router.post("/", response_model=AuditLogResponse)
def create_log(
    log: AuditLogCreate,
    db: Session = Depends(get_db)
):

    new_log = AuditLog(
        username=log.username,
        module=log.module,
        action=log.action,
        target=log.target,
        ip_address=log.ip_address,
        status=log.status,
    )

    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    log_activity(
        db=db,
        activity=f"Audit Logged: {new_log.action}",
        performed_by=new_log.username,
        module="Audit Logs",
    )

    return new_log