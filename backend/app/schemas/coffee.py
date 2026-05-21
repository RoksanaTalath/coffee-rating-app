"""
Pydantic schemas for Coffee — request validation & response serialization.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, HttpUrl
from enum import Enum


class RoastType(str, Enum):
    LIGHT = "Light"
    MEDIUM = "Medium"
    MEDIUM_DARK = "Medium-Dark"
    DARK = "Dark"
    EXTRA_DARK = "Extra Dark"


class SortBy(str, Enum):
    NET_VOTES = "net_votes"
    UPVOTES = "upvotes"
    NAME = "name"
    CREATED_AT = "created_at"


# ── Request Schemas ─────────────────────────────────────────────────────────

class CoffeeCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, examples=["Ethiopian Yirgacheffe"])
    description: str = Field(..., min_length=10, max_length=1000)
    origin: str = Field(..., min_length=2, max_length=100, examples=["Ethiopia"])
    roast_type: RoastType
    image_url: Optional[str] = Field(None, max_length=500)


class CoffeeUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    description: Optional[str] = Field(None, min_length=10, max_length=1000)
    origin: Optional[str] = Field(None, min_length=2, max_length=100)
    roast_type: Optional[RoastType] = None
    image_url: Optional[str] = Field(None, max_length=500)


# ── Response Schemas ────────────────────────────────────────────────────────

class CoffeeResponse(BaseModel):
    id: int
    name: str
    description: str
    origin: str
    roast_type: str
    image_url: Optional[str]
    upvotes: int
    downvotes: int
    net_votes: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PaginatedCoffeeResponse(BaseModel):
    items: List[CoffeeResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_prev: bool


# ── Vote Schemas ────────────────────────────────────────────────────────────

class VoteType(str, Enum):
    UP = "up"
    DOWN = "down"


class VoteResponse(BaseModel):
    coffee_id: int
    vote_type: str
    upvotes: int
    downvotes: int
    net_votes: int
    message: str


# ── Stats Schema ────────────────────────────────────────────────────────────

class StatsResponse(BaseModel):
    total_coffees: int
    total_votes: int
    total_upvotes: int
    total_downvotes: int
    most_voted_coffee: Optional[CoffeeResponse]
    top_rated_coffee: Optional[CoffeeResponse]
