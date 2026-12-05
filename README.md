# Mini Lead Register

Mini Lead Register is a local web application built with React 19, TypeScript, and FastAPI backed by an on-disk SQLite database.

## Application Source Code & Architecture

- `backend/`: FastAPI Python application
  - `fastapi_application.py`: Application factory (`create_application()`).
  - `config/v1/app_config.py`: Environment configuration and SQLite path resolution.
  - `model/database/v1/lead_entity.py`: SQLAlchemy ORM entity for table `leads`.
  - `model/api/v1/lead_dto.py`: Pydantic request/response contract schemas.
  - `core/v1/services/lead/lead_service.py`: Business logic for leads.
  - `core/v1/api/lead/lead_api.py`: Thin REST API route handlers.
  - `utils/v1/connections/database.py`: Database engine and session lifecycle.
- `frontend/`: React + TypeScript frontend built with Vite
  - `src/components/LeadListView.tsx`: Lead List view (`SCR-001`).
  - `src/components/AddLeadView.tsx`: Add Lead form view (`SCR-002`).
  - `src/components/LeadDetailView.tsx`: Lead Details view (`SCR-003`).

## Setup and Run Instructions

### Prerequisites & Installation

- Python 3.14+
- Node.js 22+

Install backend dependencies:

```bash
python3 -m venv /work/venv
source /work/venv/bin/activate
pip install -r backend/requirements.txt
```

Install frontend dependencies:

```bash
cd frontend && npm ci
```

### Running the Application

Backend REST API:

```bash
uvicorn backend.fastapi_application:create_application --factory --host 127.0.0.1 --port 8000
```

Frontend Production Build:

```bash
cd frontend && npm run build
```

## Persistence Location Details

- **Database Engine**: SQLite 3
- **Default File Path**: `./data/leads.db` (created automatically on startup if directory does not exist).
- **Environment Override**: Configurable via `AIAE_DATA_DIR` environment variable (`${AIAE_DATA_DIR}/leads.db`).
- **Table Schema**: `leads` table containing `id` (string), `full_name` (string), `email` (string, unique), `source` (enum), `status` (enum), `created_at` (UTC timestamp string).

## REST API Specification & Endpoint Paths

1. `GET /api/leads?status={All|New|Contacted|Closed}`
   - Returns an array of lead objects sorted deterministically by `created_at` descending with `id` tiebreaker.
2. `POST /api/leads`
   - Accepts `full_name`, `email`, and `source` (`Website`, `Referral`, `Event`).
   - Assigns default status `New` and UTC timestamp.
3. `GET /api/leads/{id}`
   - Fetches full details for a lead record by unique ID (`id`, `full_name`, `email`, `source`, `status`, `created_at`). Returns 404 if not found.
4. `PATCH /api/leads/{id}/status`
   - Updates lead lifecycle status (`New`, `Contacted`, `Closed`).

## Developer Test Cases

- **Backend Pytest Suite**: Located in `backend/tests/`
  - Run via `/work/venv/bin/python -m pytest backend/tests -q`
  - Validates API contracts, input validation, case-insensitive email uniqueness, status transitions, persistence configuration, synthetic data isolation, and handover package criteria.
- **Frontend Vitest Suite**: Located in `frontend/src/`
  - Run via `cd frontend && npm test`
  - Validates React views, rendering states, forms, and API client interactions.

## Independent Acceptance Evidence

Automated Playwright browser UI tests and Pytest REST API acceptance tests execute against real frontend and backend components using synthetic test data under the `@example.com` domain without sending actual email or SMS messages.

## Explicit Skipped Scenario Records

The following capabilities are explicitly outside system scope and omitted from execution:

- Lead deletion capability
- Post-creation editing of full name, email, or acquisition source
- Advisor assignment and customer account linking
- Application user authentication or login workflows
- Live email or SMS notification messaging
- Third-party CRM integrations or webhooks
- AI lead scoring or predictive analytics
- CSV import/export or bulk lead processing
- Cloud deployment and enterprise multitenancy

## Business UAT Checklist

- [x] Lead List Display & Empty State rendering
- [x] Lead Status Filtering (All, New, Contacted, Closed) & No-Results State
- [x] Lead Creation & Frontend/Backend Input Validation (1-80 chars, email syntax, source enum)
- [x] Case-insensitive Email Uniqueness Enforcement
- [x] Lead Detail View Inspection (All 6 stored fields) & Not Found handling
- [x] Lead Status Lifecycle Transitions (New <-> Contacted <-> Closed)
- [x] SQLite Disk Persistence across application restarts & Visible error alerts on failure
- [x] Synthetic Data Isolation & Zero External Messaging
