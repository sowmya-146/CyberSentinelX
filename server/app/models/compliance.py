from sqlalchemy import Column, Integer, String
from app.database import Base


class Compliance(Base):
    __tablename__ = "compliance"

    id = Column(Integer, primary_key=True, index=True)

    standard = Column(String, nullable=False)

    framework = Column(String, nullable=False)

    status = Column(String, nullable=False)

    compliance_percentage = Column(Integer, nullable=False)

    owner = Column(String, nullable=False)

    # ==========================================
    # LIVE COMPLIANCE MONITORING
    # ==========================================

    wazuh_event_count = Column(
        Integer,
        default=0,
        nullable=False
    )

    failed_control_count = Column(
        Integer,
        default=0,
        nullable=False
    )

    source = Column(
        String,
        default="Manual",
        nullable=False
    )

    last_detected = Column(
        String,
        nullable=True
    )