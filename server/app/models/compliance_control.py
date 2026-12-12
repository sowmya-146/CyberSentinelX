from sqlalchemy import Column, Integer, String, Text, Date, ForeignKey
from app.database import Base


class ComplianceControl(Base):
    __tablename__ = "compliance_controls"

    id = Column(Integer, primary_key=True, index=True)

    compliance_id = Column(
        Integer,
        ForeignKey("compliance.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    control_id = Column(String(100), nullable=False)
    control_name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)

    category = Column(String(100), nullable=True)
    owner = Column(String(150), nullable=True)

    status = Column(
        String(50),
        default="Not Implemented",
        nullable=False
    )

    implementation_notes = Column(Text, nullable=True)
    target_date = Column(Date, nullable=True)