"""
Coffee Service — all business logic for coffee CRUD and voting.
Keeps endpoints thin; all data access lives here.
"""

from typing import Optional, List, Tuple
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, asc, or_

from app.models.coffee import Coffee
from app.models.vote import Vote
from app.schemas.coffee import CoffeeCreate, CoffeeUpdate, RoastType, SortBy, VoteType
from app.core.config import settings
from app.core.logging import logger


class CoffeeService:

    @staticmethod
    async def get_all(
        db: AsyncSession,
        page: int = 1,
        page_size: int = settings.DEFAULT_PAGE_SIZE,
        search: Optional[str] = None,
        roast_type: Optional[RoastType] = None,
        sort_by: SortBy = SortBy.NET_VOTES,
        sort_order: str = "desc",
    ) -> Tuple[List[Coffee], int]:
        """Fetch coffees with search, filter, sort, and pagination."""
        query = select(Coffee)

        # Search filter
        if search:
            term = f"%{search.lower()}%"
            query = query.where(
                or_(
                    func.lower(Coffee.name).like(term),
                    func.lower(Coffee.origin).like(term),
                    func.lower(Coffee.description).like(term),
                )
            )

        # Roast type filter
        if roast_type:
            query = query.where(Coffee.roast_type == roast_type.value)

        # Sorting
        sort_col_map = {
            SortBy.NET_VOTES: (Coffee.upvotes - Coffee.downvotes),
            SortBy.UPVOTES: Coffee.upvotes,
            SortBy.NAME: Coffee.name,
            SortBy.CREATED_AT: Coffee.created_at,
        }
        sort_col = sort_col_map[sort_by]
        order_fn = desc if sort_order == "desc" else asc
        query = query.order_by(order_fn(sort_col))

        # Count total (before pagination)
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await db.execute(count_query)
        total = total_result.scalar_one()

        # Pagination
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)

        result = await db.execute(query)
        coffees = result.scalars().all()
        return list(coffees), total

    @staticmethod
    async def get_by_id(db: AsyncSession, coffee_id: int) -> Optional[Coffee]:
        result = await db.execute(select(Coffee).where(Coffee.id == coffee_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(db: AsyncSession, data: CoffeeCreate) -> Coffee:
        coffee = Coffee(**data.model_dump())
        db.add(coffee)
        await db.flush()
        await db.refresh(coffee)
        logger.info(f"Created coffee: {coffee.name} (id={coffee.id})")
        return coffee

    @staticmethod
    async def update(db: AsyncSession, coffee: Coffee, data: CoffeeUpdate) -> Coffee:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(coffee, field, value)
        coffee.updated_at = datetime.now(timezone.utc)
        await db.flush()
        await db.refresh(coffee)
        return coffee

    @staticmethod
    async def delete(db: AsyncSession, coffee: Coffee) -> None:
        await db.delete(coffee)
        await db.flush()

    @staticmethod
    async def vote(
        db: AsyncSession,
        coffee: Coffee,
        vote_type: VoteType,
        voter_ip: str,
    ) -> Coffee:
        """
        Record a vote, enforcing debounce per IP per coffee.
        Prevents rapid double-voting from the same client.
        """
        debounce_window = datetime.now(timezone.utc) - timedelta(
            seconds=settings.VOTE_DEBOUNCE_SECONDS
        )

        # Check recent vote from same IP
        recent_vote = await db.execute(
            select(Vote).where(
                Vote.coffee_id == coffee.id,
                Vote.voter_ip == voter_ip,
                Vote.created_at >= debounce_window,
            )
        )
        if recent_vote.scalar_one_or_none():
            # Return current state without modifying — debounce hit
            return coffee

        # Record the vote
        vote_record = Vote(
            coffee_id=coffee.id,
            voter_ip=voter_ip,
            vote_type=vote_type.value,
        )
        db.add(vote_record)

        # Update counts
        if vote_type == VoteType.UP:
            coffee.upvotes += 1
        else:
            coffee.downvotes += 1

        coffee.updated_at = datetime.now(timezone.utc)
        await db.flush()
        await db.refresh(coffee)

        logger.info(
            f"Vote recorded: coffee_id={coffee.id}, type={vote_type.value}, ip={voter_ip}"
        )
        return coffee

    @staticmethod
    async def get_stats(db: AsyncSession) -> dict:
        """Aggregate stats for the dashboard."""
        total_coffees = (await db.execute(select(func.count(Coffee.id)))).scalar_one()
        total_upvotes = (await db.execute(select(func.sum(Coffee.upvotes)))).scalar_one() or 0
        total_downvotes = (await db.execute(select(func.sum(Coffee.downvotes)))).scalar_one() or 0

        # Most voted (highest upvotes)
        most_voted = (
            await db.execute(select(Coffee).order_by(desc(Coffee.upvotes)).limit(1))
        ).scalar_one_or_none()

        # Top rated (highest net votes)
        top_rated = (
            await db.execute(
                select(Coffee).order_by(desc(Coffee.upvotes - Coffee.downvotes)).limit(1)
            )
        ).scalar_one_or_none()

        return {
            "total_coffees": total_coffees,
            "total_votes": total_upvotes + total_downvotes,
            "total_upvotes": total_upvotes,
            "total_downvotes": total_downvotes,
            "most_voted_coffee": most_voted,
            "top_rated_coffee": top_rated,
        }

    @staticmethod
    async def get_leaderboard(db: AsyncSession, limit: int = 5) -> List[Coffee]:
        """Return top N coffees by net votes."""
        result = await db.execute(
            select(Coffee)
            .order_by(desc(Coffee.upvotes - Coffee.downvotes))
            .limit(limit)
        )
        return list(result.scalars().all())
