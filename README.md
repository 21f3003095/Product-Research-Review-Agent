# Product Research & Review Agent (Agentic-AI)

An AI-powered product research application that helps users research products, analyze customer sentiment, verify product claims, compare alternatives, and generate buying recommendations.

## Overview

The Product Research & Review Agent combines web research with an agentic AI workflow to turn a product-related query into a structured research report.

The application uses a React frontend and a FastAPI backend. LangGraph orchestrates the research workflow, Gemini powers language-model tasks, Tavily retrieves web research, and SQLite stores research history.

## Key Features

- **Product research:** Submit a natural-language query to start a research workflow.
- **Web research:** Retrieve relevant information from web sources using Tavily.
- **Product extraction:** Organize discovered product information, specifications, features, and prices where available.
- **Review analysis:** Summarize customer sentiment, positive points, recurring complaints, and negative feedback.
- **Claim verification:** Check product claims against available evidence and sources.
- **Product comparison:** Compare identified products and highlight strengths, weaknesses, and trade-offs.
- **AI recommendations:** Generate a recommendation based on the collected research.
- **Research history:** Save research records in a local SQLite database and revisit previous reports.
- **PDF export:** Export a research report as a PDF.

> Research quality depends on the availability and reliability of the sources returned by web search and the model's analysis. Check cited sources before making a purchase decision.

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- JavaScript

### Backend
- Python 3.11+
- FastAPI
- LangGraph
- LangChain
- Google Gemini API (`langchain-google-genai`)
- Tavily Search API
- SQLAlchemy
- SQLite
- Pydantic

## Architecture

```text
React + Vite frontend
        |
        | HTTP requests
        v
FastAPI backend
        |
        +---- Research API
        |
        +---- LangGraph research workflow
        |         |
        |         +---- Query analysis
        |         +---- Research planning
        |         +---- Web research (Tavily)
        |         +---- Product information extraction
        |         +---- Review and sentiment analysis
        |         +---- Product-claim verification
        |         +---- Product comparison
        |         +---- Recommendation generation
        |         +---- Final report generation
        |
        +---- SQLAlchemy / SQLite
                  |
                  +---- Research history
```

## Project Structure

```text
product-research-review-agent/
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   │   ├── graph.py
│   │   │   ├── nodes.py
│   │   │   └── state.py
│   │   ├── api/
│   │   │   └── routes.py
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   ├── models.py
│   │   │   └── repository.py
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── gemini.py
│   │   │   └── tavily.py
│   │   ├── config.py
│   │   └── main.py
│   ├── requirements.txt
│   └── data/                 # Local database; not committed
├── frontend/
│   ├── src/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

The tree highlights the main application areas; individual files may vary as the project evolves.

## Prerequisites

- Python 3.11 or newer
- Node.js and npm
- A Google Gemini API key
- A Tavily API key

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/21f3003095/Product-Research-Review-Agent.git
cd Product-Research-Review-Agent
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
TAVILY_API_KEY=your_tavily_api_key
```

Do not commit your `.env` file or share your API keys.

### 3. Set up the backend

From the project root:

```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

Backend base URL: `http://127.0.0.1:8000`

Interactive API documentation: `http://127.0.0.1:8000/docs`

### 4. Set up the frontend

Open a second terminal and return to the project root:

```bash
cd frontend
npm install
```

Install the PDF export dependencies if they are not already included in the frontend package:

```bash
npm install jspdf jspdf-autotable
```

Start the Vite development server:

```bash
npm run dev
```

Open the local frontend URL printed by Vite (typically `http://localhost:5173`).

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Backend welcome message |
| `GET` | `/health` | Health check |
| `POST` | `/api/research` | Start a product research request |
| `GET` | `/api/history` | Retrieve recent research history |
| `GET` | `/api/history/{research_id}` | Retrieve a saved research report |
| `DELETE` | `/api/history/{research_id}` | Delete a research history record |

### Example research request

```bash
curl -X POST "http://127.0.0.1:8000/api/research" \
  -H "Content-Type: application/json" \
  -d '{"query":"Compare noise-cancelling headphones for daily commuting"}'
```

A research request invokes the LangGraph workflow and uses the configured external APIs. It may consume Gemini and Tavily API quota.

## Notes on API Usage

- Gemini free-tier quotas and rate limits can cause a research request to fail temporarily.
- The workflow makes multiple model calls, so a single research request may consume multiple Gemini requests.
- Avoid repeatedly submitting the same query when a rate-limit error occurs.
- Check current Gemini quota information in [Google AI Studio](https://aistudio.google.com/rate-limit).
- Keep API keys in the root `.env` file. Never hardcode keys in source files.

## Current Development Status

This is an actively developed personal project. The core frontend, backend API, LangGraph workflow, external service integrations, and SQLite research-history components have been implemented. Further work includes improving API rate-limit handling, reducing unnecessary model calls, and continuing end-to-end testing.

## Future Improvements

- Add caching to avoid repeating identical research work.
- Improve retry and rate-limit handling for model calls.
- Add automated tests for API endpoints and agent nodes.
- Improve source-quality scoring and evidence traceability.
- Add more robust research progress and failure reporting.

## Author

**Rishav Sagar**

GitHub: [@21f3003095](https://github.com/21f3003095)

---

If you find this project useful, feel free to explore the code and share feedback.
