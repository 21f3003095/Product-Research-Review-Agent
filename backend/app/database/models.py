
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    JSON,
)

from app.database.connection import Base


class ResearchHistory(Base):
    """
    Stores product research requests and their results.
    """

    __tablename__ = "research_history"

    id = Column(Integer, primary_key=True, index=True)

    query = Column(String(1000), nullable=False)

    status = Column(
        String(30),
        nullable=False,
        default="pending",
    )

    query_analysis = Column(JSON, nullable=True)

    products = Column(JSON, nullable=True)

    sentiment = Column(JSON, nullable=True)

    fact_check = Column(JSON, nullable=True)

    comparison = Column(JSON, nullable=True)

    recommendation = Column(JSON, nullable=True)

    sources = Column(JSON, nullable=True)

    final_report = Column(Text, nullable=True)

    error_message = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
