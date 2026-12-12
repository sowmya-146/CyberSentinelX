from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from datetime import datetime, timezone
from app.database import Base


class ComplianceEvidence(Base):
    __tablename__ = "compliance_evidence"

    id = Column(Integer, primary_key=True, index=True)

    control_id = Column(
        Integer,
        ForeignKey("compliance_controls.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    evidence_name = Column(String(255), nullable=False)
    evidence_type = Column(String(100), nullable=False)

    description = Column(Text, nullable=True)
    file_reference = Column(Text, nullable=True)

    uploaded_by = Column(String(150), nullable=False)

    uploaded_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    status = Column(
        String(50),
        default="Pending Review",
        nullable=False
    )