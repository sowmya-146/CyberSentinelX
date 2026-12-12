from sqlalchemy import Column, Integer, String, Text
from app.database import Base


class WazuhAlert(Base):
    __tablename__ = "wazuh_alerts"

    id = Column(Integer, primary_key=True, index=True)

    alert_id = Column(String(100), unique=True, index=True)

    timestamp = Column(String(100))

    agent = Column(String(100))

    rule_id = Column(String(50))

    level = Column(Integer)

    description = Column(Text)

    mitre = Column(Text)

    full_log = Column(Text)

    location = Column(Text)
    investigation_status = Column(
        String(50),
        default="New"
    )

    investigation_notes = Column(Text)

    assigned_to = Column(
    String(100),
    default="Unassigned"
)