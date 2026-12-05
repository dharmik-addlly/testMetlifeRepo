# Mini Lead Register

Mini Lead Register is a local web application built with React 19, TypeScript, and FastAPI backed by an on-disk SQLite database.

## Architecture & Component Layout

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

## REST API Specification

1. `GET /api/leads?status={All|New|Contacted|Closed}`
   - Returns an array of lead objects sorted deterministically by `created_at` descending with `id` tiebreaker.
2. `POST /api/leads`
   - Accepts `full_name`, `email`, and `source` (`Website`, `Referral`, `Event`).
   - Assigns default status `New` and UTC timestamp.
3. `GET /api/leads/{id}`
   - Fetches full details for a lead record by unique ID (`id`, `full_name`, `email`, `source`, `status`, `created_at`). Returns 404 if not found.
4. `PATCH /api/leads/{id}/status`
   - Updates lead lifecycle status (`New`, `Contacted`, `Closed`).

## Database & Storage Configuration

- The SQLite database file defaults to `./data/leads.db`.
- Overridden via the `AIAE_DATA_DIR` environment variable.

## Developer Instructions

### Running Backend Tests

```bash
python -m pytest backend/tests -q
```

### Running Frontend Tests

```bash
cd frontend && npm test
```
