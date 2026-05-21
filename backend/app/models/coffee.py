"""
Coffee ORM model — represents a coffee item in the database.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, CheckConstraint
from sqlalchemy.orm import relationship
from app.db.base import Base


class Coffee(Base):
    __tablename__ = "coffees"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=False)
    origin = Column(String(100), nullable=False)
    roast_type = Column(String(50), nullable=False, index=True)
    image_url = Column(String(500), nullable=True)
    upvotes = Column(Integer, default=0, nullable=False)
    downvotes = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    __table_args__ = (
        CheckConstraint("upvotes >= 0", name="upvotes_non_negative"),
        CheckConstraint("downvotes >= 0", name="downvotes_non_negative"),
        CheckConstraint(
            "roast_type IN ('Light', 'Medium', 'Medium-Dark', 'Dark', 'Extra Dark')",
            name="valid_roast_type",
        ),
    )

    @property
    def net_votes(self) -> int:
        return self.upvotes - self.downvotes

    def __repr__(self) -> str:
        return f"<Coffee id={self.id} name={self.name!r}>"
