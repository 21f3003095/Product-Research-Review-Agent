
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import traceback

from app.agent.graph import research_graph
from app.schemas.request import ResearchRequest
from app.schemas.response import (
    ResearchResponse,
    DeleteResearchResponse,
)
from app.database.connection import get_db
from app.database import repository


router = APIRouter()


def serialize_research(research):
    """Convert a database record into an API response."""

    return {
        "id": research.id,
        "query": research.query,
        "status": research.status,
        "query_analysis": research.query_analysis,
        "products": research.products,
        "sentiment": research.sentiment,
        "fact_check": research.fact_check,
        "comparison": research.comparison,
        "recommendation": research.recommendation,
        "sources": research.sources,
        "final_report": research.final_report,
        "error_message": research.error_message,
        "created_at": research.created_at,
        "updated_at": research.updated_at,
    }


@router.post("/research")
def research_product(
    request: ResearchRequest,
    db: Session = Depends(get_db),
):
    """Run product research and save the results."""

    research = repository.create_research(
        db=db,
        query=request.query,
    )

    try:
        result = research_graph.invoke({
            "user_query": request.query
        })

        saved_research = repository.update_research(
            db=db,
            research_id=research.id,
            result=result,
        )

        return serialize_research(saved_research)

    except Exception as e:
        traceback.print_exc()

        repository.mark_research_failed(
            db=db,
            research_id=research.id,
            error_message=str(e),
        )

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.get("/history")
def get_research_history(
    limit: int = 50,
    db: Session = Depends(get_db),
):
    """Retrieve recent research history."""

    if limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100.",
        )

    history = repository.get_all_research(
        db=db,
        limit=limit,
    )

    return [
        serialize_research(item)
        for item in history
    ]


@router.get("/history/{research_id}")
def get_research_by_id(
    research_id: int,
    db: Session = Depends(get_db),
):
    """Retrieve a specific research report."""

    research = repository.get_research(
        db=db,
        research_id=research_id,
    )

    if not research:
        raise HTTPException(
            status_code=404,
            detail="Research record not found.",
        )

    return serialize_research(research)


@router.delete("/history/{research_id}")
def delete_research(
    research_id: int,
    db: Session = Depends(get_db),
):
    """Delete a research record."""

    deleted = repository.delete_research(
        db=db,
        research_id=research_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Research record not found.",
        )

    return {
        "message": "Research record deleted successfully.",
        "research_id": research_id,
    }
