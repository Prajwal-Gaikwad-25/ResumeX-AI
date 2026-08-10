from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from routes import resume_routes, analyzer_routes, job_match_routes, cover_letter_routes

# Load environment variables
load_dotenv()

app = FastAPI(title="ResumeX AI API")

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to ResumeX AI API"}

app.include_router(resume_routes.router, prefix="/api/resume", tags=["Resume"])
app.include_router(analyzer_routes.router, prefix="/api/analyzer", tags=["Analyzer"])
app.include_router(job_match_routes.router, prefix="/api/job-match", tags=["Job Match"])
app.include_router(cover_letter_routes.router, prefix="/api/cover-letter", tags=["Cover Letter"])
