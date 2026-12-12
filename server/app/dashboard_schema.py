from pydantic import BaseModel, Field


class DashboardResponse(BaseModel):
    security_score: int = 0
    active_alerts: int = 0
    open_risks: int = 0
    compliance_score: int = 0

    total_risks: int = 0
    critical_risks: int = 0

    total_controls: int = 0
    implemented_controls: int = 0
    compliance_gaps: int = 0

    total_assets: int = 0
    active_assets: int = 0
    critical_assets: int = 0

    frameworks: list[dict] = Field(default_factory=list)

    model_config = {
        "from_attributes": True
    }