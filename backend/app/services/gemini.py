
from langchain_google_genai import ChatGoogleGenerativeAI

from app.config import GEMINI_API_KEY


def get_gemini_model():
    """
    Initialize and return the Gemini language model.
    """

    if not GEMINI_API_KEY:
        raise ValueError(
            "GEMINI_API_KEY is missing. "
            "Check your project root .env file."
        )

    return ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        temperature=0.2,
        google_api_key=GEMINI_API_KEY,
        max_retries=3,
        timeout=60,
    )


# Shared Gemini model instance
llm = get_gemini_model()
