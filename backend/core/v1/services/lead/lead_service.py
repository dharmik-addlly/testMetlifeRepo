from sqlalchemy.orm import Session

from backend.model.database.v1.lead_entity import LeadEntity

VALID_STATUSES = {"New", "Contacted", "Closed"}


class LeadService:
    def __init__(self, session: Session) -> None:
        self.session = session

    def get_leads(self, status: str | None = "All") -> list[LeadEntity]:
        query = self.session.query(LeadEntity)
        if status and status in VALID_STATUSES:
            query = query.filter(LeadEntity.status == status)
        query = query.order_by(LeadEntity.created_at.desc(), LeadEntity.id.asc())
        return list(query.all())

    def count_total_leads(self) -> int:
        return self.session.query(LeadEntity).count()
