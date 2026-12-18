
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.database.connection import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables when the application starts
    init_db()
    yield


app = FastAPI(
    title="Product Research & Review Agent",
    description="AI-powered product research, comparison, and recommendation API.",
    version="1.0.0",
    lifespan=lifespan,
)


# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(router, prefix="/api", tags=["Product Research"])


@app.get("/")
def root():
    return {
        "message": "Product Research & Review Agent API is running."
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Product Research & Review Agent",
    }
