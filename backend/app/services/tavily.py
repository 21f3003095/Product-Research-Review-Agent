
from tavily import TavilyClient

from app.config import TAVILY_API_KEY


def get_tavily_client():
    """
    Initialize and return the Tavily search client.
    """

    if not TAVILY_API_KEY:
        raise ValueError(
            "TAVILY_API_KEY is missing. "
            "Check your project root .env file."
        )

    return TavilyClient(api_key=TAVILY_API_KEY)


# Shared Tavily client instance
tavily_client = get_tavily_client()


def search_web(
    query: str,
    max_results: int = 5,
    search_depth: str = "basic",
):
    """
    Search the web using Tavily.
    """

    if not query or not query.strip():
        return []

    response = tavily_client.search(
        query=query,
        search_depth=search_depth,
        max_results=max_results,
        include_answer=False,
    )

    return response.get("results", [])
