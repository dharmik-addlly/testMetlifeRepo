from sqlalchemy import CheckConstraint, String
from sqlalchemy.orm import Mapped, mapped_column

from backend.utils.v1.connections.database import Base


class LeadEntity(Base):
    __tablename__ = "leads"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    full_name: Mapped[str] = mapped_column(String(80), nullable=False)
    email: Mapped[str] = mapped_column(
        String(255), nullable=False, unique=True, index=True
    )
    source: Mapped[str] = mapped_column(String(20), nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="New")
    created_at: Mapped[str] = mapped_column(String(35), nullable=False)

    __table_args__ = (
        CheckConstraint(
            "source IN ('Website', 'Referral', 'Event')", name="check_source_enum"
        ),
        CheckConstraint(
            "status IN ('New', 'Contacted', 'Closed')", name="check_status_enum"
        ),
    )
