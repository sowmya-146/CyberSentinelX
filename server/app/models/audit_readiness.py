from sqlalchemy import Column, Integer, String, Date, DateTime
from datetime import datetime, timezone
from app.database import Base


class AuditReadiness(Base):
    __tablename__ = "audit_readiness"

    id = Column(Integer, primary_key=True, index=True)

    target_days = Column(Integer, default=45, nullable=False)

    target_date = Column(Date, nullable=True)

    status = Column(
        String(50),
        default="Preparing",
        nullable=False
    )

    notes = Column(String(1000), nullable=True)

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )