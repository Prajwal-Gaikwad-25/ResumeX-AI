import json
from services.ai_service import DEMO_MODE, model

class JobMatcher:
    @staticmethod
    def match_resume_to_job(resume_text: str, job_description: str) -> dict:
        if DEMO_MODE or not model:
            return {
                "matchPercentage": 78,
                "matchingSkills": ["Python", "Machine Learning", "SQL", "HTML", "JavaScript"],
                "missingSkills": ["TensorFlow", "Power BI", "AWS"],
                "experienceMatch": "Your experience aligns well, but you may need more emphasis on cloud deployment (AWS).",
                "educationMatch": "Your education fully satisfies the job requirements."
            }
        
        prompt = f"""
        Act as an expert technical recruiter and ATS software. Compare the following resume to the job description.
        Calculate a match percentage out of 100 based on skills, experience, and education.
        Extract exact matching skills and identify critical missing skills requested in the job description.
        Provide brief feedback on the experience and education match.
        
        Return ONLY a JSON object with this exact structure:
        {{
            "matchPercentage": 85,
            "matchingSkills": ["Skill1", "Skill2"],
            "missingSkills": ["Missing1", "Missing2"],
            "experienceMatch": "Brief feedback on experience fit.",
            "educationMatch": "Brief feedback on education fit."
        }}

        Resume: {resume_text}
        
        Job Description: {job_description}
        """

        try:
            response = model.generate_content(prompt)
            clean_json = response.text.replace("```json", "").replace("```", "").strip()
            return json.loads(clean_json)
        except Exception as e:
            print(f"Job Matcher AI Error: {e}")
            return {
                "matchPercentage": 0,
                "matchingSkills": [],
                "missingSkills": ["Error analyzing data"],
                "experienceMatch": "Could not analyze.",
                "educationMatch": "Could not analyze."
            }
