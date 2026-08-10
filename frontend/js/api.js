const API_BASE_URL = "http://localhost:8000/api";

export async function generateSummaryAPI(profileData) {
    try {
        const response = await fetch(`${API_BASE_URL}/resume/generate-summary`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profile_data: profileData })
        });
        if(!response.ok) throw new Error("API Error");
        const data = await response.json();
        return data.summary;
    } catch(err) {
        console.error(err);
        return "Failed to generate summary. Is the backend running?";
    }
}

export async function improveBulletAPI(bulletPoint) {
    try {
        const response = await fetch(`${API_BASE_URL}/resume/improve-bullet`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bullet_point: bulletPoint })
        });
        if(!response.ok) throw new Error("API Error");
        const data = await response.json();
        return data.improved_bullet;
    } catch(err) {
        console.error(err);
        return bulletPoint; // Return original on error
    }
}

export async function suggestSkillsAPI(resumeText, jobDesc = "") {
    try {
        const response = await fetch(`${API_BASE_URL}/resume/suggest-skills`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resume_text: resumeText, job_description: jobDesc })
        });
        if(!response.ok) throw new Error("API Error");
        return await response.json();
    } catch(err) {
        console.error(err);
        return null;
    }
}

export async function analyzeResumeAPI(file) {
    try {
        const formData = new FormData();
        formData.append("file", file);
        
        const response = await fetch(`${API_BASE_URL}/analyzer/analyze`, {
            method: 'POST',
            body: formData
        });
        
        if(!response.ok) {
            const errData = await response.json();
            throw new Error(errData.detail || "API Error");
        }
        return await response.json();
    } catch(err) {
        console.error(err);
        throw err;
    }
}

export async function jobMatchAPI(resumeText, jobDescription) {
    try {
        const response = await fetch(`${API_BASE_URL}/job-match/match`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resume_text: resumeText, job_description: jobDescription })
        });
        if(!response.ok) throw new Error("API Error");
        return await response.json();
    } catch(err) {
        console.error(err);
        return null;
    }
}

export async function generateCoverLetterAPI(resumeText, jobDescription, jobTitle, company, candidateName) {
    try {
        const response = await fetch(`${API_BASE_URL}/cover-letter/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                resume_text: resumeText, 
                job_description: jobDescription,
                job_title: jobTitle,
                company: company,
                candidate_name: candidateName
            })
        });
        if(!response.ok) throw new Error("API Error");
        const data = await response.json();
        return data.cover_letter;
    } catch(err) {
        console.error(err);
        return "Failed to generate cover letter.";
    }
}
