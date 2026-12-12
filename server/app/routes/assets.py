from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.utils.activity_logger import log_activity
from app.database import get_db
from app.models import Asset
from app.schemas import AssetCreate, AssetResponse

router = APIRouter(
    prefix="/assets",
    tags=["Asset Management"]
)

# ==========================
# Get All Assets
# ==========================

@router.get("/", response_model=list[AssetResponse])
def get_assets(db: Session = Depends(get_db)):
    return db.query(Asset).all()


# ==========================
# Create Asset
# ==========================

@router.post("/", response_model=AssetResponse)
def create_asset(
    asset: AssetCreate,
    db: Session = Depends(get_db)
):

    new_asset = Asset(
        asset_name=asset.asset_name,
        asset_type=asset.asset_type,
        owner=asset.owner,
        department=asset.department,
        criticality=asset.criticality,
        ip_address=asset.ip_address,
        operating_system=asset.operating_system,
        status=asset.status,
    )

    db.add(new_asset)
    db.commit()
    db.refresh(new_asset)
    log_activity(
        db=db,
        activity=f"Added Asset: {new_asset.asset_name}",
        performed_by="Admin",
        module="Assets",
    )

    return new_asset


# ==========================
# Update Asset
# ==========================

@router.put("/{asset_id}", response_model=AssetResponse)
def update_asset(
    asset_id: int,
    asset: AssetCreate,
    db: Session = Depends(get_db)
):

    existing_asset = db.query(Asset).filter(
        Asset.id == asset_id
    ).first()

    if not existing_asset:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )

    existing_asset.asset_name = asset.asset_name
    existing_asset.asset_type = asset.asset_type
    existing_asset.owner = asset.owner
    existing_asset.department = asset.department
    existing_asset.criticality = asset.criticality
    existing_asset.ip_address = asset.ip_address
    existing_asset.operating_system = asset.operating_system
    existing_asset.status = asset.status

    db.commit()
    db.refresh(existing_asset)
    log_activity(
        db=db,
        activity=f"Updated Asset: {asset.asset_name}",
        performed_by="Admin",
        module="Assets",
    )

    return existing_asset


# ==========================
# Delete Asset
# ==========================

@router.delete("/{asset_id}")
def delete_asset(
    asset_id: int,
    db: Session = Depends(get_db)
):

    existing_asset = db.query(Asset).filter(
        Asset.id == asset_id
    ).first()

    if not existing_asset:
        raise HTTPException(
            status_code=404,
            detail="Asset not found"
        )
    asset_name = asset.asset_name
    db.delete(existing_asset)
    db.commit()
    log_activity(
        db=db,
        activity=f"Deleted Asset: {asset_name}",
        performed_by="Admin",
        module="Assets",
    )

    return {
        "message": "Asset deleted successfully"
    }