from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import backend.utils.v1.connections.database as db_module
from backend.fastapi_application import create_application
from backend.model.database.v1.lead_entity import LeadEntity


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("AIAE_DATA_DIR", str(tmp_path))
    db_module._engine = None
    db_module._SessionFactory = None
    app = create_application()
    with TestClient(app) as test_client:
        yield test_client
    db_module._engine = None
    db_module._SessionFactory = None


def test_list_leads_empty_database(client: TestClient):
    response = client.get("/api/leads")
    assert response.status_code == 200
    assert response.json() == []


def test_query_leads_with_database_records(client: TestClient):
    session_factory = db_module.get_session_factory()
    with session_factory() as session:
        lead1 = LeadEntity(
            id="lead-001",
            full_name="Mira Demo",
            email="mira.demo@example.com",
            source="Website",
            status="New",
            created_at="2025-02-23T10:00:00.000Z",
        )
        lead2 = LeadEntity(
            id="lead-002",
            full_name="Dev Sample",
            email="dev.sample@example.com",
            source="Referral",
            status="Contacted",
            created_at="2025-02-22T14:30:00.000Z",
        )
        session.add_all([lead1, lead2])
        session.commit()

    list_res = client.get("/api/leads")
    assert list_res.status_code == 200
    leads = list_res.json()
    assert len(leads) == 2
    assert leads[0]["id"] == "lead-001"
    assert leads[1]["id"] == "lead-002"


def test_filter_leads_by_status(client: TestClient):
    session_factory = db_module.get_session_factory()
    with session_factory() as session:
        lead1 = LeadEntity(
            id="lead-101",
            full_name="Mira Demo",
            email="mira.demo@example.com",
            source="Website",
            status="New",
            created_at="2025-02-23T10:00:00.000Z",
        )
        lead2 = LeadEntity(
            id="lead-102",
            full_name="Dev Sample",
            email="dev.sample@example.com",
            source="Referral",
            status="Contacted",
            created_at="2025-02-22T14:30:00.000Z",
        )
        lead3 = LeadEntity(
            id="lead-103",
            full_name="Sana Example",
            email="sana.example@example.com",
            source="Event",
            status="Closed",
            created_at="2025-02-21T09:15:00.000Z",
        )
        session.add_all([lead1, lead2, lead3])
        session.commit()

    res_new = client.get("/api/leads?status=New")
    assert res_new.status_code == 200
    assert len(res_new.json()) == 1
    assert res_new.json()[0]["id"] == "lead-101"

    res_contacted = client.get("/api/leads?status=Contacted")
    assert res_contacted.status_code == 200
    assert len(res_contacted.json()) == 1
    assert res_contacted.json()[0]["id"] == "lead-102"

    res_closed = client.get("/api/leads?status=Closed")
    assert res_closed.status_code == 200
    assert len(res_closed.json()) == 1
    assert res_closed.json()[0]["id"] == "lead-103"

    res_all = client.get("/api/leads?status=All")
    assert res_all.status_code == 200
    assert len(res_all.json()) == 3
