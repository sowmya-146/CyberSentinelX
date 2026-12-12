from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    UniqueConstraint,
)

from app.database import Base


class RiskAlertLink(Base):
    """
    A user-approved link between a GRC risk and a Wazuh alert.

    One risk can have many alerts. The same alert cannot be linked
    to the same risk twice. Deleting either side removes only the link.
    """

    __tablename__ = "risk_alert_links"

    __table_args__ = (
        UniqueConstraint(
            "risk_id",
            "wazuh_alert_id",
            name="uq_risk_alert_link",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    risk_id = Column(
        Integer,
        ForeignKey("risks.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    wazuh_alert_id = Column(
        Integer,
        ForeignKey("wazuh_alerts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    linked_by = Column(String(100), nullable=False, default="Admin")

    linked_at = Column(DateTime, nullable=False, default=datetime.now)

    notes = Column(Text, nullable=True)