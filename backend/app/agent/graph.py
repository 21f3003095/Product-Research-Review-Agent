
from langgraph.graph import StateGraph, START, END

from .state import ResearchState

from .nodes import (
    analyze_query,
    create_research_plan,
    web_research,
    extract_product_information,
    analyze_reviews,
    verify_product_claims,
    compare_products,
    generate_recommendation,
    generate_final_report,
)


def build_research_graph():
    """
    Build the Product Research & Review Agent graph.
    """

    graph = StateGraph(ResearchState)

    # Stage 1: Query Analysis
    graph.add_node("analyze_query", analyze_query)

    # Stage 2: Research Planning
    graph.add_node("create_research_plan", create_research_plan)

    # Stage 3: Web Research
    graph.add_node("web_research", web_research)

    # Stage 4: Product Information Extraction
    graph.add_node(
        "extract_product_information",
        extract_product_information
    )

    # Stage 5: Review & Sentiment Analysis
    graph.add_node("analyze_reviews", analyze_reviews)

    # Stage 6: Fact Checking
    graph.add_node(
        "verify_product_claims",
        verify_product_claims
    )

    # Stage 7: Product Comparison
    graph.add_node("compare_products", compare_products)

    # Stage 8: Final Recommendation
    graph.add_node(
        "generate_recommendation",
        generate_recommendation
    )

    # Stage 9: Final Report Generation
    graph.add_node(
        "generate_final_report",
        generate_final_report
    )

    # Connect all stages
    graph.add_edge(START, "analyze_query")

    graph.add_edge(
        "analyze_query",
        "create_research_plan"
    )

    graph.add_edge(
        "create_research_plan",
        "web_research"
    )

    graph.add_edge(
        "web_research",
        "extract_product_information"
    )

    graph.add_edge(
        "extract_product_information",
        "analyze_reviews"
    )

    graph.add_edge(
        "analyze_reviews",
        "verify_product_claims"
    )

    graph.add_edge(
        "verify_product_claims",
        "compare_products"
    )

    graph.add_edge(
        "compare_products",
        "generate_recommendation"
    )

    graph.add_edge(
        "generate_recommendation",
        "generate_final_report"
    )

    graph.add_edge(
        "generate_final_report",
        END
    )

    return graph.compile()


research_graph = build_research_graph()
