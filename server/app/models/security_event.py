from sqlalchemy import Column, Integer, String

from app.database import Base


class SecurityEvent(Base):
    __tablename__ = "security_events"

    id = Column(Integer, primary_key=True, index=True)

    event_name = Column(String, nullable=False)

    severity = Column(String, nullable=False)

    source = Column(String, nullable=False)

    status = Column(String, default="Open")

    assigned_to = Column(String, nullable=False)