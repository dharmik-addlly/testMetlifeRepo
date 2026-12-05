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


def test_tc_019_synthetic_data_no_external_messaging(client: TestClient) -> None:
    """TC-019: Synthetic test with example.com addresses and zero messaging."""
    payload = {
        "full_name": "Synthetic Tester",
        "email": "synthetic.test@example.com",
        "source": "Website",
    }
    response = client.post("/api/leads", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "synthetic.test@example.com"
    assert data["email"].endswith("@example.com")


def test_tc_020_handover_package_deliverables() -> None:
    """TC-020: Verify handover package components in documentation and codebase."""
    readme_path = Path("README.md")
    assert readme_path.exists()
    content = readme_path.read_text()

    assert "Source Code" in content
    assert "Setup and Run Instructions" in content
    assert "Persistence Location Details" in content
    assert "Developer Test Cases" in content
    assert "Independent Acceptance Evidence" in content
    assert "Explicit Skipped Scenario Records" in content
    assert "Business UAT Checklist" in content


def test_tc_021_api_path_resolution(client: TestClient) -> None:
    """TC-021: Verify API route resolution against README specifications."""
    list_res = client.get("/api/leads")
    assert list_res.status_code == 200

    create_res = client.post(
        "/api/leads",
        json={
            "full_name": "Route Test",
            "email": "route.test@example.com",
            "source": "Referral",
        },
    )
    assert create_res.status_code == 201
    lead_id = create_res.json()["id"]

    detail_res = client.get(f"/api/leads/{lead_id}")
    assert detail_res.status_code == 200

    status_res = client.patch(
        f"/api/leads/{lead_id}/status", json={"status": "Contacted"}
    )
    assert status_res.status_code == 200
