import os
import sys

# Ensure backend root directory is in sys.path
backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database.db import init_db
from routes import resume_routes, analyzer_routes, job_match_routes, cover_letter_routes, user_routes, admin_routes

# Load environment variables
load_dotenv()

app = FastAPI(title="ResumeX AI API")

# Initialize database on startup
@app.on_event("startup")
def startup_db_client():
    init_db()

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to ResumeX AI API with SQLite Database & Admin Panel"}

app.include_router(resume_routes.router, prefix="/api/resume", tags=["Resume"])
app.include_router(analyzer_routes.router, prefix="/api/analyzer", tags=["Analyzer"])
app.include_router(job_match_routes.router, prefix="/api/job-match", tags=["Job Match"])
app.include_router(cover_letter_routes.router, prefix="/api/cover-letter", tags=["Cover Letter"])
app.include_router(user_routes.router, prefix="/api/users", tags=["Users"])
app.include_router(admin_routes.router, prefix="/api/admin", tags=["Admin"])
