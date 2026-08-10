import json
from services.ai_service import AIService, DEMO_MODE, model

class ATSChecker:
    @staticmethod
    def check_resume(resume_text: str) -> dict:
        if DEMO_MODE or not model:
            # Demo response
            return {
                "atsScore": 82,
                "missingSections": ["Certifications"],
                "formattingIssues": ["Avoid using tables or complex graphics"],
                "keywordSuggestions": ["Team Leadership", "Agile Methodologies"],
                "overallFeedback": "Your resume has a strong foundation, but lacks ATS-friendly keyword optimization. Ensure section headers are standard."
            }
        
        prompt = f"""
        Act as an expert ATS (Applicant Tracking System) software. Analyze the following resume text.
        Calculate an ATS score out of 100 based on standard formatting, section presence (Experience, Education, Skills, Summary), and keyword richness.
        Return ONLY a JSON object with this exact structure:
        {{
            "atsScore": 85,
            "missingSections": ["Section1", "Section2"],
            "formattingIssues": ["Issue1", "Issue2"],
            "keywordSuggestions": ["Keyword1", "Keyword2"],
            "overallFeedback": "A brief 2-sentence summary of the resume quality."
        }}

        Resume Text: {resume_text}
        """

        try:
            response = model.generate_content(prompt)
            clean_json = response.text.replace("```json", "").replace("```", "").strip()
            return json.loads(clean_json)
        except Exception as e:
            print(f"ATS Check AI Error: {e}")
            return {
                "atsScore": 50,
                "missingSections": ["Error parsing resume"],
                "formattingIssues": ["Could not complete AI analysis"],
                "keywordSuggestions": [],
                "overallFeedback": "An error occurred during analysis. Try simplifying the document format."
            }
