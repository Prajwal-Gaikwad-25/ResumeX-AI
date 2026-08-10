from pydantic import BaseModel
from typing import List, Optional

class GenerateSummaryRequest(BaseModel):
    profile_data: str

class ImproveBulletRequest(BaseModel):
    bullet_point: str

class SuggestSkillsRequest(BaseModel):
    resume_text: str
    job_description: Optional[str] = ""

class ResumeCreateUpdate(BaseModel):
    title: str
    personalInfo: dict
    summary: Optional[str] = ""
    experience: List[dict] = []
    education: List[dict] = []
    skills: str = ""

class JobMatchRequest(BaseModel):
    resume_text: str
    job_description: str

class CoverLetterRequest(BaseModel):
    resume_text: str
    job_description: str
    job_title: str
    company: str
    candidate_name: str
