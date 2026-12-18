
import os
from pathlib import Path

from dotenv import load_dotenv


# Locate project root
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Load environment variables
ENV_FILE = PROJECT_ROOT / ".env"
load_dotenv(ENV_FILE)


# API credentials
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")


def validate_api_keys():
    """Validate required API credentials."""

    missing_keys = []

    if not GEMINI_API_KEY:
        missing_keys.append("GEMINI_API_KEY")

    if not TAVILY_API_KEY:
        missing_keys.append("TAVILY_API_KEY")

    if missing_keys:
        raise ValueError(
            f"Missing API keys in {ENV_FILE}: "
            + ", ".join(missing_keys)
        )
