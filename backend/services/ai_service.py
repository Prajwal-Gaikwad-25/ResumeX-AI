import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() == "true"
API_KEY = os.getenv("AI_API_KEY")

if not DEMO_MODE and API_KEY:
    genai.configure(api_key=API_KEY)
    model = genai.GenerativeModel(os.getenv("AI_MODEL", "gemini-1.5-flash"))
else:
    model = None

class AIService:
    @staticmethod
    def generate_summary(profile_data: str) -> str:
        if DEMO_MODE or not model:
            return "Highly motivated and detail-oriented professional with a strong foundation in Artificial Intelligence and Machine Learning. Adept at Python programming, web development, and database management. Proven ability to build scalable applications and optimize complex algorithms."
        
        try:
            prompt = f"Act as an expert resume writer. Generate a concise, professional resume summary (max 3-4 sentences) based on this profile: {profile_data}. Make it ATS-friendly and impactful."
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"AI Error: {e}")
            return "Error generating summary. Please try again later."

    @staticmethod
    def improve_bullet_point(bullet: str) -> str:
        if DEMO_MODE or not model:
            return f"- Spearheaded the initiative resulting in a 20% improvement in workflow efficiency.\n- Collaborated with cross-functional teams to deliver high-quality project outcomes on time."
        
        try:
            prompt = f"Act as an expert resume writer. Improve the following resume bullet point to make it more professional, impactful, and action-oriented using strong action verbs. Do not invent false metrics. Original: '{bullet}'"
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"AI Error: {e}")
            return bullet

    @staticmethod
    def suggest_skills(resume_text: str, job_description: str = "") -> dict:
        if DEMO_MODE or not model:
            return {
                "existing": ["Python", "HTML", "CSS"],
                "recommended": ["Machine Learning", "FastAPI", "Docker", "TailwindCSS"]
            }
        
        try:
            prompt = f"""
            Act as an expert technical recruiter. Based on the following resume text and an optional job description, extract existing skills and recommend missing but relevant skills.
            Return ONLY a valid JSON object with this exact structure, nothing else:
            {{
                "existing": ["skill1", "skill2"],
                "recommended": ["skill3", "skill4"]
            }}
            
            Resume: {resume_text}
            Job Description: {job_description}
            """
            response = model.generate_content(prompt)
            clean_json = response.text.replace("```json", "").replace("```", "").strip()
            return json.loads(clean_json)
        except Exception as e:
            print(f"AI Error: {e}")
            return {"existing": [], "recommended": []}
