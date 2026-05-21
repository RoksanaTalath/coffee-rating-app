"""
Coffee API endpoints — versioned under /api/v1/coffees.
Thin controllers that delegate to CoffeeService.
"""

import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.coffee import (
    CoffeeCreate,
    CoffeeUpdate,
    CoffeeResponse,
    PaginatedCoffeeResponse,
    VoteResponse,
    StatsResponse,
    RoastType,
    SortBy,
    VoteType,
)
from app.services.coffee_service import CoffeeService
from app.core.config import settings

router = APIRouter(prefix="/coffees", tags=["Coffees"])


def _get_client_ip(request: Request) -> str:
    """Extract real client IP, respecting X-Forwarded-For from proxies."""
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


# ── GET /coffees ─────────────────────────────────────────────────────────────

@router.get("", response_model=PaginatedCoffeeResponse, summary="List coffees")
async def list_coffees(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(settings.DEFAULT_PAGE_SIZE, ge=1, le=settings.MAX_PAGE_SIZE),
    search: Optional[str] = Query(None, max_length=100, description="Search by name, origin"),
    roast_type: Optional[RoastType] = Query(None),
    sort_by: SortBy = Query(SortBy.NET_VOTES),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    db: AsyncSession = Depends(get_db),
):
    coffees, total = await CoffeeService.get_all(
        db, page, page_size, search, roast_type, sort_by, sort_order
    )
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    return PaginatedCoffeeResponse(
        items=[_enrich(c) for c in coffees],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_prev=page > 1,
    )


# ── GET /coffees/stats ───────────────────────────────────────────────────────

@router.get("/stats", response_model=StatsResponse, summary="Global statistics")
async def get_stats(db: AsyncSession = Depends(get_db)):
    data = await CoffeeService.get_stats(db)
    return StatsResponse(
        **{k: (_enrich(v) if hasattr(v, "id") and v else v) for k, v in data.items()}
    )


# ── GET /coffees/leaderboard ─────────────────────────────────────────────────

@router.get("/leaderboard", response_model=list[CoffeeResponse], summary="Top rated coffees")
async def get_leaderboard(
    limit: int = Query(5, ge=1, le=20),
    db: AsyncSession = Depends(get_db),
):
    coffees = await CoffeeService.get_leaderboard(db, limit)
    return [_enrich(c) for c in coffees]


# ── GET /coffees/{id} ────────────────────────────────────────────────────────

@router.get("/{coffee_id}", response_model=CoffeeResponse, summary="Get coffee by ID")
async def get_coffee(coffee_id: int, db: AsyncSession = Depends(get_db)):
    coffee = await CoffeeService.get_by_id(db, coffee_id)
    if not coffee:
        raise HTTPException(status_code=404, detail=f"Coffee with id={coffee_id} not found")
    return _enrich(coffee)


# ── POST /coffees ────────────────────────────────────────────────────────────

@router.post("", response_model=CoffeeResponse, status_code=status.HTTP_201_CREATED, summary="Create coffee")
async def create_coffee(data: CoffeeCreate, db: AsyncSession = Depends(get_db)):
    coffee = await CoffeeService.create(db, data)
    return _enrich(coffee)


# ── PATCH /coffees/{id} ──────────────────────────────────────────────────────

@router.patch("/{coffee_id}", response_model=CoffeeResponse, summary="Update coffee")
async def update_coffee(coffee_id: int, data: CoffeeUpdate, db: AsyncSession = Depends(get_db)):
    coffee = await CoffeeService.get_by_id(db, coffee_id)
    if not coffee:
        raise HTTPException(status_code=404, detail=f"Coffee with id={coffee_id} not found")
    updated = await CoffeeService.update(db, coffee, data)
    return _enrich(updated)


# ── DELETE /coffees/{id} ─────────────────────────────────────────────────────

@router.delete("/{coffee_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete coffee")
async def delete_coffee(coffee_id: int, db: AsyncSession = Depends(get_db)):
    coffee = await CoffeeService.get_by_id(db, coffee_id)
    if not coffee:
        raise HTTPException(status_code=404, detail=f"Coffee with id={coffee_id} not found")
    await CoffeeService.delete(db, coffee)


# ── POST /coffees/{id}/vote ──────────────────────────────────────────────────

@router.post("/{coffee_id}/vote/{vote_type}", response_model=VoteResponse, summary="Vote on coffee")
async def vote_coffee(
    coffee_id: int,
    vote_type: VoteType,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    coffee = await CoffeeService.get_by_id(db, coffee_id)
    if not coffee:
        raise HTTPException(status_code=404, detail=f"Coffee with id={coffee_id} not found")

    voter_ip = _get_client_ip(request)
    updated = await CoffeeService.vote(db, coffee, vote_type, voter_ip)

    return VoteResponse(
        coffee_id=updated.id,
        vote_type=vote_type.value,
        upvotes=updated.upvotes,
        downvotes=updated.downvotes,
        net_votes=updated.upvotes - updated.downvotes,
        message=f"Vote recorded ({'👍' if vote_type == VoteType.UP else '👎'})",
    )


# ── Helper ────────────────────────────────────────────────────────────────────

def _enrich(coffee) -> CoffeeResponse:
    """Convert ORM object → response schema with computed net_votes."""
    return CoffeeResponse(
        id=coffee.id,
        name=coffee.name,
        description=coffee.description,
        origin=coffee.origin,
        roast_type=coffee.roast_type,
        image_url=coffee.image_url,
        upvotes=coffee.upvotes,
        downvotes=coffee.downvotes,
        net_votes=coffee.upvotes - coffee.downvotes,
        created_at=coffee.created_at,
        updated_at=coffee.updated_at,
    )
