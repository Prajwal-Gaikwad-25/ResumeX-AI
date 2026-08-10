# ResumeX AI – Intelligent Resume Assistant

**"Build Better. Apply Smarter."**

ResumeX AI is a complete, production-style AI Resume Assistant web application. Designed for students, freshers, and job seekers to create, analyze, and optimize professional resumes and cover letters using the power of Artificial Intelligence.

## Features

- **AI Resume Builder:** Build a professional ATS-friendly resume from scratch with live PDF preview.
- **AI Summary Generator:** Instantly generate impactful professional summaries based on your profile.
- **AI Bullet Point Improver:** Enhance weak experience bullet points into professional, action-oriented achievements.
- **ATS Checker & Resume Analyzer:** Upload your PDF/DOCX resume and get an instant ATS score, formatting feedback, and keyword suggestions.
- **Job Description Matcher:** Compare your resume against a specific job description to find missing skills and match percentages.
- **AI Cover Letter Generator:** Generate highly customized cover letters tailored to a specific job and company.
- **PDF Download:** Export your generated resume into a clean, professional, ATS-friendly A4 PDF.
- **Demo Mode:** Fully testable application even without an active AI API key using intelligent mock data.

## Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Tailwind CSS (via CDN), Phosphor Icons.
- **Backend:** Python, FastAPI.
- **Database:** Firebase Firestore & Firebase Authentication.
- **AI Provider:** Google Gemini API (Configurable).

## Project Architecture

```text
ResumeX-AI/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── resume-builder.html
│   ├── resume-analyzer.html
│   ├── job-match.html
│   └── cover-letter.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── firebase-config.js
│   │   ├── resume-builder.js
│   │   ├── analyzer.js
│   │   ├── job-match.js
│   │   └── cover-letter.js
│
├── backend/
│   ├── main.py
│   ├── routes/
│   │   ├── resume_routes.py
│   │   ├── analyzer_routes.py
│   │   ├── job_match_routes.py
│   │   └── cover_letter_routes.py
│   ├── services/
│   │   ├── ai_service.py
│   │   ├── resume_parser.py
│   │   ├── ats_checker.py
│   │   ├── job_matcher.py
│   │   └── cover_letter.py
│   ├── models/
│   │   └── resume_schemas.py
│
├── firebase/
│   └── firebase_config.example.json
├── .env.example
├── sample_data.txt
└── requirements.txt
```

## Installation Instructions

### Prerequisites
- Python 3.9+
- A modern web browser

### 1. Clone & Environment Setup
Clone this repository to your local machine.

```bash
# Navigate to project folder
cd ResumeX-AI

# Install Python requirements
pip install -r requirements.txt
```

### 2. Environment Variables
Copy `.env.example` to `.env` and fill in the details.

```env
AI_API_KEY=your_gemini_api_key_here
AI_MODEL=gemini-1.5-flash
DEMO_MODE=false
```
*Note: If you do not have an API key, set `DEMO_MODE=true` to test the application using mock data.*

### 3. Firebase Setup
1. Create a project on the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password).
3. Enable **Firestore Database**.
4. Get your Web App config and update `frontend/js/firebase-config.js` with your keys.

## Running the Application

### Running Backend (FastAPI)
Run the following command from the root project directory:
```bash
uvicorn backend.main:app --reload
```
The API will be available at: `http://localhost:8000`
You can view the interactive API documentation at: `http://localhost:8000/docs`

### Running Frontend
Since the frontend uses ES6 modules (`import/export`), you must serve it via a local HTTP server. Do not open `index.html` directly from the file system.

Using Python:
```bash
cd frontend
python -m http.server 3000
```
Open your browser and navigate to: `http://localhost:3000`

## Demo Mode
The application is built with a `DEMO_MODE` to allow grading and presentation without incurring API costs. When `DEMO_MODE=true` in your `.env` file, the AI service functions will return structured, realistic mock data for summaries, bullet points, cover letters, and ATS checking.

## Sample Data
See `sample_data.txt` for example candidate profiles and job descriptions to test the Job Match and Cover Letter features.

## Future Improvements
- Multi-page PDF exports for longer resumes.
- Theme customizer (colors, fonts) for resumes.
- User profile dashboard to save multiple resume versions in Firestore.
- OAuth (Google/GitHub) Authentication.
