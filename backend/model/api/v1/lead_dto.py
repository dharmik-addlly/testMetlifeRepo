from typing import Literal

from pydantic import BaseModel, ConfigDict


class LeadResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    full_name: str
    email: str
    source: Literal["Website", "Referral", "Event"]
    status: Literal["New", "Contacted", "Closed"]
    created_at: str


class LeadCreate(BaseModel):
    full_name: str
    email: str
    source: str


class LeadStatusUpdate(BaseModel):
    status: Literal["New", "Contacted", "Closed"]
