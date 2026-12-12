from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey
from app.database import Base


class AIAnalysis(Base):
    __tablename__ = "ai_analyses"

    id = Column(Integer, primary_key=True, index=True)

    alert_id = Column(
        Integer,
        ForeignKey("wazuh_alerts.id"),
        nullable=False,
        index=True
    )

    threat_summary = Column(Text, nullable=False)

    risk_level = Column(String, nullable=False)

    attack_type = Column(String, nullable=False)

    mitre_technique = Column(String, nullable=True)

    impact = Column(Text, nullable=True)

    recommendations = Column(Text, nullable=True)

    confidence = Column(Float, nullable=True)