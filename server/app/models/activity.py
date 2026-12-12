from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime

from app.database import Base


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)

    activity = Column(String, nullable=False)

    performed_by = Column(String, nullable=False)

    module = Column(String, nullable=False)

    timestamp = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )