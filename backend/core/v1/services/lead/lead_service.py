import uuid
from datetime import UTC, datetime

from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.model.database.v1.lead_entity import LeadEntity

VALID_SOURCES = {"Website", "Referral", "Event"}
VALID_STATUSES = {"New", "Contacted", "Closed"}


def now_utc_iso() -> str:
    dt = datetime.now(UTC)
    return dt.strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"


class LeadService:
    def __init__(self, session: Session) -> None:
        self.session = session

    def get_leads(self, status: str | None = "All") -> list[LeadEntity]:
        query = self.session.query(LeadEntity)
        if status and status in VALID_STATUSES:
            query = query.filter(LeadEntity.status == status)
        query = query.order_by(LeadEntity.created_at.desc(), LeadEntity.id.asc())
        return list(query.all())

    def get_lead_by_id(self, lead_id: str) -> LeadEntity | None:
        return self.session.query(LeadEntity).filter(LeadEntity.id == lead_id).first()

    def get_lead_by_email(self, email: str) -> LeadEntity | None:
        normalized_email = email.strip().lower()
        return (
            self.session.query(LeadEntity)
            .filter(func.lower(LeadEntity.email) == normalized_email)
            .first()
        )

    def count_total_leads(self) -> int:
        return self.session.query(LeadEntity).count()

    def update_lead_status(self, lead_id: str, new_status: str) -> LeadEntity | None:
        lead = self.get_lead_by_id(lead_id)
        if not lead:
            return None
        lead.status = new_status
        self.session.commit()
        self.session.refresh(lead)
        return lead

    def create_lead(self, full_name: str, email: str, source: str) -> LeadEntity:
        trimmed_name = full_name.strip()
        normalized_email = email.strip().lower()
        server_id = f"lead-{uuid.uuid4().hex[:12]}"
        created_at = now_utc_iso()

        lead = LeadEntity(
            id=server_id,
            full_name=trimmed_name,
            email=normalized_email,
            source=source,
            status="New",
            created_at=created_at,
        )
        self.session.add(lead)
        self.session.commit()
        self.session.refresh(lead)
        return lead
