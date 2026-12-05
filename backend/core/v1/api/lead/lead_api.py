from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from backend.core.v1.services.lead.lead_service import LeadService
from backend.model.api.v1.lead_dto import LeadResponse
from backend.utils.v1.connections.database import get_db_session

router = APIRouter(prefix="/api/leads", tags=["Leads"])


@router.get("", response_model=list[LeadResponse])
def list_leads(
    db: Annotated[Session, Depends(get_db_session)],
    status_param: Annotated[str | None, Query(alias="status")] = "All",
) -> list[LeadResponse]:
    try:
        service = LeadService(db)
        filter_status = (
            status_param if status_param in ("New", "Contacted", "Closed") else "All"
        )
        leads = service.get_leads(status=filter_status)
        return [
            LeadResponse(
                id=lead.id,
                full_name=lead.full_name,
                email=lead.email,
                source=lead.source,  # type: ignore[arg-type]
                status=lead.status,  # type: ignore[arg-type]
                created_at=lead.created_at,
            )
            for lead in leads
        ]
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database query operation failed",
        ) from exc
