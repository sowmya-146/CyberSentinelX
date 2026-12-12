from pydantic import BaseModel


class DashboardSummary(BaseModel):
    security_score: int
    active_alerts: int
    open_risks: int
    compliance_score: int