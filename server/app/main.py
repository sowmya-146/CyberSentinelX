from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app import models

from app.routes import auth
from app.routes import dashboard
from app.routes import risks
from app.routes import security_events
from app.routes import compliance
from app.routes import assets
from app.routes import audit
from app.routes import user_management
from app.routes import activity
from app.routes import dashboard_analytics
from app.routes import wazuh
from app.routes import risk_intelligence
from app.routes import risk_suggestions
from app.routes import risk_auto
from app.routes import compliance_controls
from app.routes import compliance_evidence
from app.routes import audit_readiness


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Cyber Sentinel X API",
    version="1.0.0"
)


# =========================================================
# CORS CONFIGURATION
# =========================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# ROUTES
# =========================================================

app.include_router(auth.router)

app.include_router(dashboard.router)

app.include_router(risks.router)

app.include_router(security_events.router)

app.include_router(compliance.router)

app.include_router(assets.router)

app.include_router(audit.router)

app.include_router(user_management.router)

app.include_router(activity.router)

app.include_router(dashboard_analytics.router)

app.include_router(wazuh.router)

app.include_router(risk_intelligence.router)

app.include_router(risk_suggestions.router)

app.include_router(risk_auto.router)

app.include_router(compliance_controls.router)

app.include_router(compliance_evidence.router)

app.include_router(audit_readiness.router)
# =========================================================
# ROOT
# =========================================================

@app.get("/")
def root():

    return {
        "message": "Cyber Sentinel X Backend Running"
    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
def health():

    return {
        "status": "Healthy",
        "database": "Connected"
    }