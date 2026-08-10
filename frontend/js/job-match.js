import { jobMatchAPI } from './api.js';

const matchBtn = document.getElementById('match-btn');
const loading = document.getElementById('loading');
const resultsPlaceholder = document.getElementById('results-placeholder');
const resultsContent = document.getElementById('results-content');

if(matchBtn) {
    matchBtn.addEventListener('click', async () => {
        const resumeText = document.getElementById('resume-text').value.trim();
        const jobDesc = document.getElementById('job-desc').value.trim();
        
        if(!resumeText || !jobDesc) {
            alert("Please paste both your resume and the job description.");
            return;
        }
        
        matchBtn.disabled = true;
        matchBtn.classList.add('opacity-50');
        loading.classList.remove('hidden');
        resultsPlaceholder.classList.add('hidden');
        resultsContent.classList.add('hidden');
        
        try {
            const data = await jobMatchAPI(resumeText, jobDesc);
            if(data) {
                displayResults(data);
            } else {
                alert("Failed to analyze job match.");
                resultsPlaceholder.classList.remove('hidden');
            }
        } catch(e) {
            console.error(e);
            alert("Error occurred.");
            resultsPlaceholder.classList.remove('hidden');
        } finally {
            matchBtn.disabled = false;
            matchBtn.classList.remove('opacity-50');
            loading.classList.add('hidden');
        }
    });
}

function displayResults(data) {
    resultsContent.classList.remove('hidden');
    
    const score = data.matchPercentage || 0;
    const scoreEl = document.getElementById('match-score');
    scoreEl.textContent = `${score}%`;
    
    if(score >= 80) scoreEl.className = "inline-flex items-center justify-center w-32 h-32 rounded-full border-8 border-green-500 text-4xl font-bold text-secondary";
    else if(score >= 50) scoreEl.className = "inline-flex items-center justify-center w-32 h-32 rounded-full border-8 border-yellow-500 text-4xl font-bold text-secondary";
    else scoreEl.className = "inline-flex items-center justify-center w-32 h-32 rounded-full border-8 border-red-500 text-4xl font-bold text-secondary";
    
    // Skills
    const matchingContainer = document.getElementById('matching-skills');
    matchingContainer.innerHTML = '';
    (data.matchingSkills || []).forEach(s => {
        const span = document.createElement('span');
        span.className = "bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium border border-green-100";
        span.textContent = s;
        matchingContainer.appendChild(span);
    });
    if(matchingContainer.innerHTML === '') matchingContainer.innerHTML = '<span class="text-sm text-gray-500">None found</span>';
    
    const missingContainer = document.getElementById('missing-skills');
    missingContainer.innerHTML = '';
    (data.missingSkills || []).forEach(s => {
        const span = document.createElement('span');
        span.className = "bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-medium border border-red-100";
        span.textContent = s;
        missingContainer.appendChild(span);
    });
    if(missingContainer.innerHTML === '') missingContainer.innerHTML = '<span class="text-sm text-gray-500">None found</span>';
    
    document.getElementById('exp-match').textContent = data.experienceMatch || "N/A";
    document.getElementById('edu-match').textContent = data.educationMatch || "N/A";
}
