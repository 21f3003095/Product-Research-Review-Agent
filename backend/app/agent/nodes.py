from typing import List

from pydantic import BaseModel, Field

from .state import ResearchState

from ..services.gemini import llm
from ..services.tavily import search_web

class QueryAnalysis(BaseModel):
    category: str = Field(
        description=(
            "The product category, for example "
            "headphones, laptop, smartphone."
        )
    )

    products: List[str] = Field(
        default_factory=list,
        description=(
            "Specific product names mentioned by "
            "the user, if any."
        )
    )

    budget: str | None = Field(
        default=None,
        description="User's budget if mentioned."
    )

    currency: str | None = Field(
        default=None,
        description=(
            "Currency associated with the budget, "
            "for example INR or USD."
        )
    )

    use_case: str | None = Field(
        default=None,
        description="The user's intended use case."
    )

    requirements: List[str] = Field(
        default_factory=list,
        description=(
            "Specific requirements or priorities "
            "mentioned by the user."
        )
    )

    intent: str = Field(
        description=(
            "The user's intent. Examples: recommendation, "
            "comparison, review, product_research."
        )
    )


class ResearchPlan(BaseModel):
    tasks: List[str] = Field(
        description=(
            "A list of specific research tasks "
            "required to answer the question."
        )
    )

class Product(BaseModel):
    name: str = Field(
        description="Full product name."
    )

    brand: str | None = Field(
        default=None,
        description="Product brand."
    )

    price: str | None = Field(
        default=None,
        description="Price mentioned in the research sources."
    )

    specifications: dict = Field(
        default_factory=dict,
        description=(
            "Important specifications explicitly "
            "mentioned in the sources."
        )
    )

    features: List[str] = Field(
        default_factory=list,
        description=(
            "Important product features explicitly "
            "mentioned in the sources."
        )
    )

    source_urls: List[str] = Field(
        default_factory=list,
        description=(
            "URLs that support the extracted information."
        )
    )


class ProductExtraction(BaseModel):
    products: List[Product] = Field(
        default_factory=list,
        description=(
            "Products identified from the web research."
        )
    )

class SentimentAnalysis(BaseModel):
    overall_sentiment: str = Field(
        description=(
            "Overall customer sentiment. "
            "Must be positive, mixed, or negative."
        )
    )

    positive_points: List[str] = Field(
        default_factory=list,
        description=(
            "Common positive points mentioned "
            "by customers or reviewers."
        )
    )

    negative_points: List[str] = Field(
        default_factory=list,
        description=(
            "Common negative points mentioned "
            "by customers or reviewers."
        )
    )

    common_complaints: List[str] = Field(
        default_factory=list,
        description=(
            "Recurring complaints or issues "
            "mentioned across the sources."
        )
    )

    review_summary: str = Field(
        description=(
            "Concise summary of the customer and "
            "professional review sentiment."
        )
    )


class FactCheckItem(BaseModel):
    product_name: str = Field(
        description="Name of the product being checked."
    )

    claim: str = Field(
        description="The factual product claim being checked."
    )

    verdict: str = Field(
        description=(
            "Use only: supported, contradicted, "
            "or insufficient_evidence."
        )
    )

    evidence: str = Field(
        description=(
            "Relevant evidence from the provided sources. "
            "Explain if evidence is missing."
        )
    )

    source_urls: List[str] = Field(
        default_factory=list,
        description=(
            "URLs from the provided research that support "
            "the verdict. Use only supplied URLs."
        )
    )


class FactCheckReport(BaseModel):
    results: List[FactCheckItem] = Field(
        default_factory=list,
        description="Fact-check results for product claims."
    )



class ProductComparisonItem(BaseModel):
    product_name: str = Field(
        description="Exact product name being compared."
    )
    price: str = Field(
        description="Known price or Not available."
    )
    key_specifications: List[str] = Field(
        default_factory=list,
        description="Important specifications from research."
    )
    strengths: List[str] = Field(
        default_factory=list,
        description="Evidence-backed product strengths."
    )
    weaknesses: List[str] = Field(
        default_factory=list,
        description="Evidence-backed limitations or weaknesses."
    )
    customer_sentiment: str = Field(
        description="Summary of customer review sentiment."
    )
    fact_check_status: str = Field(
        description="Summary of relevant fact-checking verdicts."
    )


class ProductComparisonReport(BaseModel):
    comparison_summary: str = Field(
        description="Overall comparison of the researched products."
    )
    comparison_dimensions: List[str] = Field(
        default_factory=list,
        description="Dimensions used to compare the products."
    )
    products: List[ProductComparisonItem] = Field(
        default_factory=list,
        description="Individual product comparison details."
    )
    important_tradeoffs: List[str] = Field(
        default_factory=list,
        description="Important tradeoffs between products."
    )



class RecommendationReport(BaseModel):
    recommended_product: str = Field(
        description="Name of the recommended product."
    )
    recommendation_reason: str = Field(
        description="Why this product is recommended."
    )
    confidence: str = Field(
        description="High, Medium, or Low, based on evidence quality."
    )
    alternative_products: List[str] = Field(
        default_factory=list,
        description="Other suitable products and their use cases."
    )
    buying_considerations: List[str] = Field(
        default_factory=list,
        description="Important things to consider before buying."
    )
    best_for: List[str] = Field(
        default_factory=list,
        description="Types of users or use cases suited to the recommendation."
    )
    limitations: List[str] = Field(
        default_factory=list,
        description="Missing information or limitations in the research."
    )








def analyze_query(state: ResearchState) -> ResearchState:
    """
    Analyze the user's product question and convert
    it into structured information.
    """

    user_query = state["user_query"]

    structured_llm = llm.with_structured_output(
        QueryAnalysis
    )

    prompt = f"""
You are the Query Analyzer for a
Product Research & Review Agent.

Analyze the user's product-related question and extract
the important information needed for product research.

User question:
{user_query}

Identify:

- Product category
- Specific products mentioned
- Budget
- Currency
- Intended use case
- User requirements or priorities
- User intent

Do not invent information that the user did not provide.

If something is not mentioned, return null
or an empty list.
"""

    result = structured_llm.invoke(prompt)

    return {
        **state,
        "query_analysis": result.model_dump(),
    }


def create_research_plan(
    state: ResearchState
) -> ResearchState:
    """
    Create a research plan based on the
    structured query analysis.
    """

    query_analysis = state["query_analysis"]

    structured_llm = llm.with_structured_output(
        ResearchPlan
    )

    prompt = f"""
You are the Research Planner for a
Product Research & Review Agent.

Based on the following query analysis, create a
practical research plan that another agent can
execute using web search.

Query analysis:

{query_analysis}

The research should normally consider:

- Relevant products
- Current pricing when applicable
- Important specifications
- Product features
- Professional reviews
- Customer sentiment
- Common complaints or weaknesses
- Comparison criteria
- Important claims that should later be fact-checked

Only include research tasks relevant to
the user's question.

Return a clear list of specific research tasks.
"""

    result = structured_llm.invoke(prompt)

    return {
        **state,
        "research_plan": result.tasks,
    }




def web_research(state: ResearchState) -> ResearchState:
    """
    Execute research tasks using Tavily.
    Remove duplicate URLs and maintain source metadata.
    """

    research_plan = state.get("research_plan", [])

    all_results = []
    unique_sources = {}
    
    for task in research_plan:

        results = search_web(
            query=task,
            max_results=5,
            search_depth="basic",
        )

        for result in results:

            url = result.get("url")

            if not url:
                continue

            normalized_url = url.strip().rstrip("/").lower()

            source = {
                "query": task,
                "title": result.get("title"),
                "url": url,
                "content": result.get("content"),
            }

            # Avoid duplicate URLs
            if normalized_url in unique_sources:
                continue

            unique_sources[normalized_url] = source
            all_results.append(source)

    return {
        **state,
        "search_results": all_results,
        "sources": all_results,
    }




def extract_product_information(
    state: ResearchState
) -> ResearchState:
    """
    Extract structured product information from
    the collected web search results.
    """

    search_results = state.get(
        "search_results",
        []
    )

    if not search_results:
        return {
            **state,
            "products": [],
        }

    research_text = ""

    for index, result in enumerate(
        search_results,
        start=1
    ):
        research_text += f"""
SOURCE {index}

Title:
{result.get("title")}

URL:
{result.get("url")}

Content:
{result.get("content")}

----------------------------------------
"""

    structured_llm = llm.with_structured_output(
        ProductExtraction
    )

    prompt = f"""
You are the Product Information Extraction
agent for a Product Research & Review Agent.

Extract products and their information from the
provided web research.

IMPORTANT RULES:

1. Only extract information explicitly supported
   by the provided sources.

2. Do not invent specifications or prices.

3. If information is unavailable, use null or
   an empty list/dictionary.

4. Preserve the source URL associated with
   each product.

5. Identify distinct products rather than
   creating duplicate entries.

6. Focus on products relevant to the user's
   original query.

Original user query:
{state["user_query"]}

Query analysis:
{state.get("query_analysis", {})}

Web research:
{research_text}
"""

    result = structured_llm.invoke(prompt)

    products = [
        product.model_dump()
        for product in result.products
    ]

    return {
        **state,
        "products": products,
    }

def analyze_reviews(
    state: ResearchState
) -> ResearchState:
    """
    Analyze review-related information from the
    collected web research.
    """

    search_results = state.get(
        "search_results",
        []
    )

    products = state.get(
        "products",
        []
    )

    if not search_results or not products:
        return {
            **state,
            "reviews": [],
            "sentiment": {},
        }

    review_text = ""

    for index, result in enumerate(
        search_results,
        start=1
    ):
        review_text += f"""
SOURCE {index}

Title:
{result.get("title")}

URL:
{result.get("url")}

Content:
{result.get("content")}

----------------------------------------
"""

    structured_llm = llm.with_structured_output(
        SentimentAnalysis
    )

    all_sentiment = {}

    for product in products:

        product_name = product["name"]

        prompt = f"""
You are the Review and Sentiment Analysis
agent for a Product Research & Review Agent.

Analyze the available research for:

Product:
{product_name}

Original user query:
{state["user_query"]}

Product information:
{product}

Research sources:
{review_text}

Your task:

1. Identify positive opinions.
2. Identify negative opinions.
3. Identify recurring complaints.
4. Determine overall sentiment.
5. Summarize what customers and reviewers
   generally say about the product.

IMPORTANT:

- Only use information present in the sources.
- Do not invent customer opinions.
- Do not treat a single isolated complaint
  as a common complaint.
- If there is insufficient review information,
  clearly reflect that in the summary.
"""

        result = structured_llm.invoke(prompt)

        all_sentiment[product_name] = (
            result.model_dump()
        )

    return {
        **state,
        "sentiment": all_sentiment,
    }



def verify_product_claims(
    state: ResearchState
) -> ResearchState:
    """
    Verify factual product claims against the
    web research collected by Tavily.
    """

    products = state.get("products", [])
    search_results = state.get("search_results", [])

    if not products or not search_results:
        return {
            **state,
            "claims": [],
            "fact_check": [],
        }

    # Prepare a manageable set of research sources.
    source_context = []

    for index, source in enumerate(search_results[:20], start=1):
        source_context.append({
            "source_id": index,
            "title": source.get("title"),
            "url": source.get("url"),
            "content": (source.get("content") or "")[:1200],
        })

    structured_llm = llm.with_structured_output(
        FactCheckReport
    )

    prompt = f"""
You are the Fact Checking Agent for a
Product Research & Review Agent.

Your task is to identify and verify factual claims
about the researched products.

Original user query:
{state.get("user_query")}

Product information:
{products}

Research sources:
{source_context}

Review sentiment:
{state.get("sentiment", {})}

Instructions:

1. Identify important factual product claims from
   the product information and research.

2. Check each claim against the supplied sources.

3. Use exactly one of these verdicts:

   - supported:
     The available evidence supports the claim.

   - contradicted:
     The available evidence directly conflicts
     with the claim.

   - insufficient_evidence:
     The supplied sources do not provide enough
     reliable information to verify the claim.

4. Do not invent specifications, prices, ratings,
   or supporting evidence.

5. Do not treat customer opinions as verified
   technical facts.

6. Do not mark a claim as supported merely because
   one search result repeats it without evidence.

7. Use only URLs included in the supplied sources.
   Never invent source URLs.

8. If sources disagree, explain the disagreement
   and use insufficient_evidence unless the
   contradiction is clear.

9. Focus on important claims such as:
   - Product capacity
   - Price
   - Energy rating
   - Battery life, where applicable
   - Technical specifications
   - Product features
   - Manufacturer claims

Return the fact-check results in the required format.
"""

    result = structured_llm.invoke(prompt)

    fact_check_results = [
        item.model_dump()
        for item in result.results
    ]

    # Keep a separate list of the claims checked.
    claims = [
        {
            "product_name": item["product_name"],
            "claim": item["claim"],
        }
        for item in fact_check_results
    ]

    return {
        **state,
        "claims": claims,
        "fact_check": fact_check_results,
    }



def compare_products(state: ResearchState) -> ResearchState:

    products = state.get("products", [])
    sentiment = state.get("sentiment", {})
    fact_check = state.get("fact_check", [])

    if not products:
        return {
            **state,
            "comparison": {}
        }

    structured_llm = llm.with_structured_output(
        ProductComparisonReport
    )

    prompt = f"""
You are the Product Comparison Agent.

Compare the products using only the supplied research data.

Original user query:
{state.get("user_query")}

Product information:
{products}

Customer sentiment:
{sentiment}

Fact-checking results:
{fact_check}

Instructions:
1. Compare all researched products.
2. Use price and specifications only when available.
3. Highlight strengths and weaknesses based on evidence.
4. Include customer sentiment for each product.
5. Include relevant fact-checking results.
6. Identify important tradeoffs between products.
7. Do not invent specifications, prices, or features.
8. Do not treat customer opinions as verified facts.
9. If information is unavailable, clearly state that.
10. Do not select an overall winner or make a final buying recommendation yet.

Return the comparison in the required structured format.
"""

    result = structured_llm.invoke(prompt)

    comparison = result.model_dump()

    return {
        **state,
        "comparison": comparison
    }




def generate_recommendation(state: ResearchState) -> ResearchState:

    products = state.get("products", [])
    comparison = state.get("comparison", {})
    sentiment = state.get("sentiment", {})
    fact_check = state.get("fact_check", [])

    if not products or not comparison:
        return {
            **state,
            "recommendation": {}
        }

    structured_llm = llm.with_structured_output(
        RecommendationReport
    )

    prompt = f"""
You are the Final Recommendation Agent.

Generate a buying recommendation using the
available research and comparison results.

Original user query:
{state.get("user_query")}

Product information:
{products}

Product comparison:
{comparison}

Customer sentiment:
{sentiment}

Fact-checking results:
{fact_check}

Instructions:

1. Recommend the product that best matches the
   user's original requirements.
2. Consider budget, specifications, features,
   customer sentiment and fact-checking evidence.
3. Explain why the product is recommended.
4. Mention suitable alternative products.
5. Explain which users each product is best for.
6. Highlight important buying considerations.
7. Mention missing information and research limitations.
8. Never invent prices, specifications or features.
9. If the evidence is insufficient to select a winner,
   clearly communicate that limitation.
10. Keep the recommendation practical and unbiased.

Return the result in the required structured format.
"""

    result = structured_llm.invoke(prompt)

    recommendation = result.model_dump()

    return {
        **state,
        "recommendation": recommendation
    }



def generate_final_report(state: ResearchState) -> ResearchState:

    user_query = state.get("user_query", "")
    query_analysis = state.get("query_analysis", {})
    products = state.get("products", [])
    sentiment = state.get("sentiment", {})
    fact_check = state.get("fact_check", [])
    comparison = state.get("comparison", {})
    recommendation = state.get("recommendation", {})
    search_results = state.get("search_results", [])

    if not recommendation:
        return {
            **state,
            "final_report": "A final recommendation is not available yet."
        }

    prompt = f"""
You are the Final Report Generation Agent
for a Product Research & Review Agent.

Create a detailed, readable product buying guide
using the research information provided below.

USER QUERY:
{user_query}

QUERY ANALYSIS:
{query_analysis}

PRODUCT INFORMATION:
{products}

CUSTOMER SENTIMENT:
{sentiment}

FACT CHECKING:
{fact_check}

PRODUCT COMPARISON:
{comparison}

FINAL RECOMMENDATION:
{recommendation}

AVAILABLE RESEARCH SOURCES:
{search_results}

Instructions:

1. Write the report in Markdown.
2. Start with a clear and descriptive title.
3. Include an executive summary.
4. Explain the user's requirements.
5. Include a comparison of the researched products.
6. Highlight important specifications and prices when available.
7. Include product strengths and weaknesses.
8. Summarize customer sentiment and common complaints.
9. Explain important fact-checking findings.
10. Present the final recommendation and alternatives.
11. Include buying considerations and limitations.
12. Add a Sources section using only URLs supplied
    in the research data.
13. Do not invent product information, prices,
    ratings, specifications, or URLs.
14. Clearly identify missing or uncertain information.
15. Keep the writing professional, practical,
    unbiased, and easy to understand.

Return only the final Markdown report.
"""

    response = llm.invoke(prompt)

    report = response.content

    if isinstance(report, list):
        report = "\n".join(
            item.get("text", "")
            if isinstance(item, dict)
            else str(item)
            for item in report
        )

    return {
        **state,
        "final_report": str(report)
    }
