from fastapi import APIRouter

from backend.core.v1.api.lead.lead_api import router as lead_router

api_router = APIRouter()
api_router.include_router(lead_router)
