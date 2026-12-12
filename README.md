# CyberSentinelX

Security Operations, Risk & Compliance Management Platform

CyberSentinelX combines a Security Operations Center (SOC) view of live Wazuh alerts with a GRC (Governance, Risk and Compliance) workspace. Wazuh alerts become evidence for risks, so security activity and risk management live in one place.

## Features

- **Security Operations:** live Wazuh alerts, severity and MITRE ATT&CK analysis, investigation status, analyst assignment, notes and an investigation timeline.
- **Risk Register:** inherent and residual scoring (likelihood × impact), treatment plans, owners and review dates. Risks are created automatically from level 6+ Wazuh alerts (same category and agent share one risk), then reviewed and edited by your team.
- **Wazuh evidence:** alerts are linked to risks through a dedicated link table. You can link, unlink and view full logs and reassessment advice. Wazuh evidence never changes a risk rating automatically.
- **Compliance:** frameworks, controls, evidence and audit readiness.
- **Assets, User Management, Reports, Activity log** and a dashboard with live charts.
- **Exports:** PDF and Excel.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Recharts |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL |
| Security monitoring | Wazuh |
| Exports | jsPDF, SheetJS (XLSX) |

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](screenshots/CyberSentinelX/Login%20page.png) | ![Dashboard](screenshots/CyberSentinelX/Dashboard_1.png) |

| Security Operations | Risk Register |
|---|---|
| ![SOC](screenshots/CyberSentinelX/SOC_1.png) | ![Risk Register](screenshots/CyberSentinelX/Risk_1.png) |

## Getting started

### Prerequisites

- Python 3.11 or newer
- Node.js 18 or newer
- PostgreSQL (create an empty database named `cybersentinelx`)

### 1. Backend

```powershell
cd server
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Open `server/.env` and fill in the values:

```
DATABASE_USER=
DATABASE_PASSWORD=
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=cybersentinelx
JWT_SECRET_KEY=
```

Generate a secret key with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Start the API (tables are created automatically on first start):

```powershell
python -m uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs

### 2. Frontend

```powershell
cd client
npm install
npm run dev
```

Open http://localhost:5173. The backend only allows this origin by default.

### 3. Connect Wazuh

Configure Wazuh to forward alerts as JSON to:

```
POST http://<backend-host>:8000/wazuh/alert
```

If Wazuh runs on a different machine, start the API with `--host 0.0.0.0` and allow port 8000 through the firewall.

## Project structure

```
client/    React frontend (pages, components, services)
server/    FastAPI backend (routes, models, services)
screenshots/
```

## Security notes

- Never commit `server/.env`. It is listed in `.gitignore`.
- `JWT_SECRET_KEY` is required. The backend will not start without it.

## License

MIT. See [LICENSE](LICENSE).
