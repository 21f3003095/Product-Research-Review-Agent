
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class ResearchResponse(BaseModel):
    """Standard response for a research record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    query: str
    status: str

    query_analysis: dict[str, Any] | None = None
    products: list[dict[str, Any]] | None = None
    sentiment: dict[str, Any] | None = None
    fact_check: list[dict[str, Any]] | None = None
    comparison: dict[str, Any] | None = None
    recommendation: dict[str, Any] | None = None
    sources: list[dict[str, Any]] | None = None

    final_report: str | None = None
    error_message: str | None = None

    created_at: datetime
    updated_at: datetime


class DeleteResearchResponse(BaseModel):
    """Response after deleting a research record."""

    message: str
    research_id: int
