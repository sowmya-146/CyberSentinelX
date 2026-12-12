from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.utils.activity_logger import log_activity
from app.database import get_db
from app.models import UserManagement
from app.schemas import (
    UserManagementCreate,
    UserManagementResponse,
)

router = APIRouter(
    prefix="/users",
    tags=["User Management"],
)


# ==========================
# Get All Users
# ==========================

@router.get("/", response_model=list[UserManagementResponse])
def get_users(db: Session = Depends(get_db)):
    return db.query(UserManagement).all()


# ==========================
# Create User
# ==========================

@router.post("/", response_model=UserManagementResponse)
def create_user(
    user: UserManagementCreate,
    db: Session = Depends(get_db),
):

    existing = (
        db.query(UserManagement)
        .filter(UserManagement.email == user.email)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists",
        )

    new_user = UserManagement(
        username=user.username,
        email=user.email,
        role=user.role,
        department=user.department,
        status=user.status,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    log_activity(
        db=db,
        activity=f"Created User: {new_user.username}",
        performed_by="Admin",
        module="User Management",
    )

    return new_user


# ==========================
# Update User
# ==========================

@router.put("/{user_id}", response_model=UserManagementResponse)
def update_user(
    user_id: int,
    user: UserManagementCreate,
    db: Session = Depends(get_db),
):

    db_user = (
        db.query(UserManagement)
        .filter(UserManagement.id == user_id)
        .first()
    )

    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    db_user.username = user.username
    db_user.email = user.email
    db_user.role = user.role
    db_user.department = user.department
    db_user.status = user.status

    db.commit()
    db.refresh(db_user)
    log_activity(
        db=db,
        activity=f"Updated User: {db_user.username}",
        performed_by="Admin",
        module="User Management",
    )

    return db_user


# ==========================
# Delete User
# ==========================

@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
):

    db_user = (
        db.query(UserManagement)
        .filter(UserManagement.id == user_id)
        .first()
    )

    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )
    username = db_user.username

    db.delete(db_user)
    db.commit()
    log_activity(
        db=db,
        activity=f"Deleted User: {username}",
        performed_by="Admin",
        module="User Management",
    )

    return {
        "message": "User deleted successfully"
    }