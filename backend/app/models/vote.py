"""
Vote ORM model — tracks individual votes with IP-based spam prevention.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, CheckConstraint
from app.db.base import Base


class Vote(Base):
    __tablename__ = "votes"

    id = Column(Integer, primary_key=True, index=True)
    coffee_id = Column(Integer, ForeignKey("coffees.id", ondelete="CASCADE"), nullable=False, index=True)
    voter_ip = Column(String(45), nullable=False)   # supports IPv6
    vote_type = Column(String(10), nullable=False)  # 'up' or 'down'
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        CheckConstraint("vote_type IN ('up', 'down')", name="valid_vote_type"),
    )

    def __repr__(self) -> str:
        return f"<Vote coffee_id={self.coffee_id} type={self.vote_type}>"
