from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import backend.utils.v1.connections.database as db_module
from backend.fastapi_application import create_application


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


def test_create_valid_lead_record(client: TestClient):
    payload = {
        "full_name": "Mira Demo",
        "email": "MIRA.DEMO@EXAMPLE.COM",
        "source": "Website",
    }
    response = client.post("/api/leads", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["id"].startswith("lead-")
    assert data["full_name"] == "Mira Demo"
    assert data["email"] == "mira.demo@example.com"
    assert data["source"] == "Website"
    assert data["status"] == "New"
    assert "created_at" in data


def test_reject_invalid_full_name_input(client: TestClient):
    resp_whitespace = client.post(
        "/api/leads",
        json={
            "full_name": "   ",
            "email": "valid.email@example.com",
            "source": "Website",
        },
    )
    assert resp_whitespace.status_code == 400

    resp_too_long = client.post(
        "/api/leads",
        json={
            "full_name": "A" * 81,
            "email": "valid.email2@example.com",
            "source": "Website",
        },
    )
    assert resp_too_long.status_code == 400

    list_res = client.get("/api/leads")
    assert list_res.json() == []


def test_reject_invalid_email_and_missing_source(client: TestClient):
    resp_bad_email = client.post(
        "/api/leads",
        json={
            "full_name": "Mira Demo",
            "email": "not-an-email",
            "source": "Website",
        },
    )
    assert resp_bad_email.status_code == 422

    resp_no_source = client.post(
        "/api/leads",
        json={
            "full_name": "Mira Demo",
            "email": "mira.demo@example.com",
            "source": "",
        },
    )
    assert resp_no_source.status_code == 422

    list_res = client.get("/api/leads")
    assert list_res.json() == []


def test_reject_duplicate_email_case_insensitive(client: TestClient):
    res1 = client.post(
        "/api/leads",
        json={
            "full_name": "Mira Demo",
            "email": "mira.demo@example.com",
            "source": "Website",
        },
    )
    assert res1.status_code == 201

    res2 = client.post(
        "/api/leads",
        json={
            "full_name": "Mira Duplicate",
            "email": "MIRA.DEMO@EXAMPLE.COM",
            "source": "Referral",
        },
    )
    assert res2.status_code == 409
    assert "already exists" in res2.json()["detail"]

    list_res = client.get("/api/leads")
    assert len(list_res.json()) == 1


def test_get_lead_by_id_success(client: TestClient):
    create_res = client.post(
        "/api/leads",
        json={
            "full_name": "Mira Demo",
            "email": "mira.demo@example.com",
            "source": "Website",
        },
    )
    assert create_res.status_code == 201
    lead_id = create_res.json()["id"]

    get_res = client.get(f"/api/leads/{lead_id}")
    assert get_res.status_code == 200
    data = get_res.json()
    assert data["id"] == lead_id
    assert data["full_name"] == "Mira Demo"
    assert data["email"] == "mira.demo@example.com"
    assert data["source"] == "Website"
    assert data["status"] == "New"
    assert "created_at" in data


def test_get_lead_by_id_not_found(client: TestClient):
    get_res = client.get("/api/leads/nonexistent-id-999")
    assert get_res.status_code == 404
    assert get_res.json()["detail"] == "Lead record not found"


def test_update_lead_status_lifecycle(client: TestClient):
    create_res = client.post(
        "/api/leads",
        json={
            "full_name": "Mira Demo",
            "email": "mira.demo@example.com",
            "source": "Website",
        },
    )
    assert create_res.status_code == 201
    lead_id = create_res.json()["id"]

    # New -> Contacted
    res_contacted = client.patch(
        f"/api/leads/{lead_id}/status", json={"status": "Contacted"}
    )
    assert res_contacted.status_code == 200
    assert res_contacted.json()["status"] == "Contacted"

    # Contacted -> Closed
    res_closed = client.patch(f"/api/leads/{lead_id}/status", json={"status": "Closed"})
    assert res_closed.status_code == 200
    assert res_closed.json()["status"] == "Closed"

    # Closed -> New (reopen)
    res_reopen = client.patch(f"/api/leads/{lead_id}/status", json={"status": "New"})
    assert res_reopen.status_code == 200
    assert res_reopen.json()["status"] == "New"


def test_update_lead_status_invalid_value(client: TestClient):
    create_res = client.post(
        "/api/leads",
        json={
            "full_name": "Mira Demo",
            "email": "mira.demo@example.com",
            "source": "Website",
        },
    )
    lead_id = create_res.json()["id"]

    res_invalid = client.patch(
        f"/api/leads/{lead_id}/status", json={"status": "Pending"}
    )
    assert res_invalid.status_code == 400
    assert res_invalid.json()["detail"] == "Invalid status value"

    # Verify status remains 'New'
    get_res = client.get(f"/api/leads/{lead_id}")
    assert get_res.json()["status"] == "New"
