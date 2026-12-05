from typing import Literal

from pydantic import BaseModel


class LeadResponse(BaseModel):
    id: str
    full_name: str
    email: str
    source: Literal["Website", "Referral", "Event"]
    status: Literal["New", "Contacted", "Closed"]
    created_at: str


class LeadCreate(BaseModel):
    full_name: str
    email: str
    source: Literal["Website", "Referral", "Event"]


class LeadStatusUpdate(BaseModel):
    status: Literal["New", "Contacted", "Closed"]
