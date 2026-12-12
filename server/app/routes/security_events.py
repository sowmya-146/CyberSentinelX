from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import SecurityEvent
from app.schemas import (
    SecurityEventCreate,
    SecurityEventResponse,
)

from app.utils.activity_logger import log_activity

router = APIRouter(
    prefix="/security-events",
    tags=["Security Events"]
)


# ==========================
# Create Event
# ==========================

@router.post("/", response_model=SecurityEventResponse)
def create_event(
    event: SecurityEventCreate,
    db: Session = Depends(get_db)
):

    new_event = SecurityEvent(
        event_name=event.event_name,
        severity=event.severity,
        source=event.source,
        assigned_to=event.assigned_to,
        status="Open"
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    log_activity(
        db=db,
        activity=f"Created Event: {new_event.event_name}",
        performed_by="Admin",
        module="Security Operations",
    )

    return new_event


# ==========================
# Get All Events
# ==========================

@router.get("/", response_model=list[SecurityEventResponse])
def get_events(
    db: Session = Depends(get_db)
):

    return db.query(SecurityEvent).all()


# ==========================
# Update Event
# ==========================

@router.put("/{event_id}", response_model=SecurityEventResponse)
def update_event(
    event_id: int,
    event: SecurityEventCreate,
    db: Session = Depends(get_db)
):

    db_event = db.query(SecurityEvent).filter(
        SecurityEvent.id == event_id
    ).first()

    if not db_event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    db_event.event_name = event.event_name
    db_event.severity = event.severity
    db_event.source = event.source
    db_event.assigned_to = event.assigned_to

    db.commit()
    db.refresh(db_event)

    log_activity(
        db=db,
        activity=f"Updated Event: {db_event.event_name}",
        performed_by="Admin",
        module="Security Operations",
    )

    return db_event


# ==========================
# Delete Event
# ==========================

@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db)
):

    db_event = db.query(SecurityEvent).filter(
        SecurityEvent.id == event_id
    ).first()

    if not db_event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    event_name = db_event.event_name

    db.delete(db_event)
    db.commit()

    log_activity(
        db=db,
        activity=f"Deleted Event: {event_name}",
        performed_by="Admin",
        module="Security Operations",
    )

    return {
        "message": "Event deleted successfully"
    }