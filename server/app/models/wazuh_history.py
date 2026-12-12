from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime

from app.database import Base


class WazuhInvestigationHistory(Base):

    __tablename__ = "wazuh_investigation_history"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    alert_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    action = Column(
        String(100),
        nullable=False
    )

    old_status = Column(
        String(50)
    )

    new_status = Column(
        String(50)
    )

    notes = Column(
        Text
    )

    performed_by = Column(
        String(100),
        default="Analyst"
    )

    timestamp = Column(
        DateTime,
        default=datetime.utcnow
    )