from sqlalchemy import Column, Integer, String, DateTime, Date, Text
from app.database import Base


class Risk(Base):
    __tablename__ = "risks"

    # Identification
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=False)

    # Risk context
    asset = Column(String, nullable=True)
    threat = Column(String, nullable=True)
    vulnerability = Column(String, nullable=True)

    # Inherent risk assessment
    likelihood = Column(Integer, nullable=False, default=3)
    impact = Column(Integer, nullable=False, default=3)
    inherent_score = Column(Integer, nullable=False, default=9)
    severity = Column(String, nullable=False)

    # Ownership
    owner = Column(String, nullable=False)

    # Risk treatment
    treatment_strategy = Column(
        String, nullable=False, default="Mitigate"
    )
    treatment_plan = Column(Text, nullable=True)
    target_date = Column(Date, nullable=True)

    # Residual risk assessment
    residual_likelihood = Column(Integer, nullable=False, default=3)
    residual_impact = Column(Integer, nullable=False, default=3)
    residual_score = Column(Integer, nullable=False, default=9)

    # Lifecycle
    status = Column(String, default="Open")
    review_date = Column(Date, nullable=True)

    # Wazuh monitoring — retained for compatibility
    wazuh_event_count = Column(Integer, default=0, nullable=False)
    risk_score = Column(Integer, default=0, nullable=False)
    source = Column(String, default="Manual", nullable=False)
    last_detected = Column(DateTime, nullable=True)