from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Activity
from app.schemas import ActivityCreate, ActivityResponse

router = APIRouter(
    prefix="/activities",
    tags=["Activity Timeline"]
)


# ==========================
# Get All Activities
# ==========================

@router.get("/", response_model=list[ActivityResponse])
def get_activities(
    db: Session = Depends(get_db)
):

    return (
        db.query(Activity)
        .order_by(Activity.timestamp.desc())
        .all()
    )


# ==========================
# Create Activity
# ==========================

@router.post("/", response_model=ActivityResponse)
def create_activity(
    activity: ActivityCreate,
    db: Session = Depends(get_db)
):

    new_activity = Activity(
        activity=activity.activity,
        performed_by=activity.performed_by,
        module=activity.module,
    )

    db.add(new_activity)
    db.commit()
    db.refresh(new_activity)

    return new_activity