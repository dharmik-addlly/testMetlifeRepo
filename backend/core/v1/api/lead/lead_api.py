import re
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from backend.core.v1.services.lead.lead_service import LeadService
from backend.model.api.v1.lead_dto import LeadCreate, LeadResponse, LeadStatusUpdate
from backend.utils.v1.connections.database import get_db_session

router = APIRouter(prefix="/api/leads", tags=["Leads"])


def is_valid_email(email: str) -> bool:
    email_clean = email.strip()
    if not email_clean:
        return False
    if email_clean.endswith("."):
        return False
    if ".." in email_clean:
        return False
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    if not re.match(pattern, email_clean):
        return False
    try:
        _, domain = email_clean.split("@", 1)
        labels = domain.split(".")
        if any(not label for label in labels):
            return False
    except ValueError:
        return False
    return True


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


@router.post("", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
def create_lead(
    payload: LeadCreate,
    db: Annotated[Session, Depends(get_db_session)],
) -> LeadResponse:
    trimmed_name = payload.full_name.strip()
    if len(trimmed_name) == 0 or len(trimmed_name) > 80:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Full name must be between 1 and 80 characters after trimming",
        )

    clean_source = payload.source.strip() if payload.source else ""
    if not clean_source:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Source selection is required",
        )
    if clean_source not in ("Website", "Referral", "Event"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported source value",
        )

    clean_email = payload.email.strip().lower()
    if not is_valid_email(clean_email):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid email address syntax",
        )

    service = LeadService(db)
    if service.get_lead_by_email(clean_email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email address already exists",
        )

    try:
        created_lead = service.create_lead(
            full_name=trimmed_name, email=clean_email, source=clean_source
        )
        return LeadResponse(
            id=created_lead.id,
            full_name=created_lead.full_name,
            email=created_lead.email,
            source=created_lead.source,  # type: ignore[arg-type]
            status=created_lead.status,  # type: ignore[arg-type]
            created_at=created_lead.created_at,
        )
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email address already exists",
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database write operation failed",
        ) from exc


@router.get("/{lead_id}", response_model=LeadResponse)
def get_lead_by_id(
    lead_id: str,
    db: Annotated[Session, Depends(get_db_session)],
) -> LeadResponse:
    try:
        service = LeadService(db)
        lead = service.get_lead_by_id(lead_id)
        if not lead:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lead record not found",
            )
        return LeadResponse(
            id=lead.id,
            full_name=lead.full_name,
            email=lead.email,
            source=lead.source,  # type: ignore[arg-type]
            status=lead.status,  # type: ignore[arg-type]
            created_at=lead.created_at,
        )
    except HTTPException:
        raise
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database query operation failed",
        ) from exc


@router.patch("/{lead_id}/status", response_model=LeadResponse)
def update_lead_status(
    lead_id: str,
    payload: LeadStatusUpdate,
    db: Annotated[Session, Depends(get_db_session)],
) -> LeadResponse:
    if payload.status not in ("New", "Contacted", "Closed"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid status value",
        )
    service = LeadService(db)
    lead = service.get_lead_by_id(lead_id)
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead record not found",
        )
    try:
        updated_lead = service.update_lead_status(lead_id, payload.status)
        if not updated_lead:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Lead record not found",
            )
        return LeadResponse(
            id=updated_lead.id,
            full_name=updated_lead.full_name,
            email=updated_lead.email,
            source=updated_lead.source,  # type: ignore[arg-type]
            status=updated_lead.status,  # type: ignore[arg-type]
            created_at=updated_lead.created_at,
        )
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database write operation failed",
        ) from exc
