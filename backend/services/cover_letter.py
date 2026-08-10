from services.ai_service import DEMO_MODE, model

class CoverLetterGenerator:
    @staticmethod
    def generate(resume_text: str, job_description: str, job_title: str, company: str, candidate_name: str) -> str:
        if DEMO_MODE or not model:
            return f"""Dear Hiring Manager at {company},

I am writing to express my strong interest in the {job_title} position. With my background in Artificial Intelligence and Machine Learning, I am confident in my ability to contribute effectively to your team.

My technical skills include Python, web development, and database management, which align well with the requirements outlined in the job description. I have successfully applied these skills in previous projects, leading to measurable improvements in efficiency.

I am particularly drawn to {company} because of your innovative approach to technology. I would welcome the opportunity to discuss how my background, skills, and certifications can benefit your organization.

Thank you for your time and consideration.

Sincerely,
{candidate_name}"""
        
        prompt = f"""
        Act as an expert career coach and write a highly professional, engaging cover letter for the candidate applying to a job.
        Keep it concise (3-4 paragraphs) and tailor it specifically to the job description and the candidate's resume.
        Do not invent experience or skills that are not in the resume.

        Candidate Name: {candidate_name}
        Company: {company}
        Job Title: {job_title}
        
        Resume:
        {resume_text}
        
        Job Description:
        {job_description}
        """

        try:
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Cover Letter AI Error: {e}")
            return "Error generating cover letter. Please try again later."
