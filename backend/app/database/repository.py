
from sqlalchemy.orm import Session

from app.database.models import ResearchHistory


def create_research(db: Session, query: str):
    """Create a new research record."""

    research = ResearchHistory(
        query=query,
        status="processing",
    )

    db.add(research)
    db.commit()
    db.refresh(research)

    return research


def update_research(
    db: Session,
    research_id: int,
    result: dict,
):
    """Save completed research results."""

    research = db.query(ResearchHistory).filter(
        ResearchHistory.id == research_id
    ).first()

    if not research:
        return None

    research.status = "completed"

    research.query_analysis = result.get("query_analysis")
    research.products = result.get("products")
    research.sentiment = result.get("sentiment")
    research.fact_check = result.get("fact_check")
    research.comparison = result.get("comparison")
    research.recommendation = result.get("recommendation")
    research.sources = (
        result.get("sources")
        or result.get("search_results", [])
    )
    research.final_report = result.get("final_report")

    db.commit()
    db.refresh(research)

    return research


def mark_research_failed(
    db: Session,
    research_id: int,
    error_message: str,
):
    """Mark a research request as failed."""

    research = db.query(ResearchHistory).filter(
        ResearchHistory.id == research_id
    ).first()

    if not research:
        return None

    research.status = "failed"
    research.error_message = error_message

    db.commit()
    db.refresh(research)

    return research


def get_research(db: Session, research_id: int):
    """Retrieve a research record by ID."""

    return db.query(ResearchHistory).filter(
        ResearchHistory.id == research_id
    ).first()


def get_all_research(db: Session, limit: int = 50):
    """Retrieve recent research history."""

    return (
        db.query(ResearchHistory)
        .order_by(ResearchHistory.created_at.desc())
        .limit(limit)
        .all()
    )


def delete_research(db: Session, research_id: int):
    """Delete a research record."""

    research = get_research(db, research_id)

    if not research:
        return False

    db.delete(research)
    db.commit()

    return True
