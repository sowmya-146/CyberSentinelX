from sqlalchemy import Column, Integer

from app.database import Base


class DashboardMetric(Base):
    __tablename__ = "dashboard_metrics"

    id = Column(Integer, primary_key=True, index=True)

    security_score = Column(Integer, default=95)

    active_alerts = Column(Integer, default=12)

    open_risks = Column(Integer, default=8)

    compliance_score = Column(Integer, default=92)