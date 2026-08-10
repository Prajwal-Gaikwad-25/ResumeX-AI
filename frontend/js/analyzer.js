import { analyzeResumeAPI } from './api.js';

const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');
const uploadError = document.getElementById('upload-error');
const loadingIndicator = document.getElementById('loading-indicator');
const uploadSection = document.getElementById('upload-section');
const resultsSection = document.getElementById('results-section');

// Drag and drop events
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

['dragenter', 'dragover'].forEach(eventName => {
    dropZone.classList.add('bg-blue-50', 'border-primary');
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.classList.remove('bg-blue-50', 'border-primary');
});

dropZone.addEventListener('drop', handleDrop, false);
fileInput.addEventListener('change', handleFileSelect, false);

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
}

function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

async function handleFiles(files) {
    if(files.length === 0) return;
    const file = files[0];
    
    // Validate
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if(!validTypes.includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
        uploadError.textContent = "Please upload a valid PDF or DOCX file.";
        uploadError.classList.remove('hidden');
        return;
    }
    
    uploadError.classList.add('hidden');
    dropZone.classList.add('hidden');
    loadingIndicator.classList.remove('hidden');
    
    try {
        const result = await analyzeResumeAPI(file);
        displayResults(result);
    } catch(err) {
        loadingIndicator.classList.add('hidden');
        dropZone.classList.remove('hidden');
        uploadError.textContent = err.message || "An error occurred during analysis.";
        uploadError.classList.remove('hidden');
    }
}

function displayResults(data) {
    uploadSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    
    const score = data.atsScore || 0;
    
    // Update Score Circle
    const scoreCircle = document.getElementById('score-circle');
    const scoreText = document.getElementById('score-text');
    const scoreLabel = document.getElementById('score-label');
    
    scoreText.textContent = `${score}%`;
    scoreCircle.setAttribute('stroke-dasharray', `${score}, 100`);
    
    scoreCircle.classList.remove('score-good', 'score-avg', 'score-bad');
    if(score >= 80) {
        scoreCircle.classList.add('score-good');
        scoreLabel.textContent = "Excellent! Highly ATS compatible.";
        scoreLabel.className = "text-sm font-medium mt-4 text-center text-green-600";
    } else if (score >= 60) {
        scoreCircle.classList.add('score-avg');
        scoreLabel.textContent = "Average. Needs some improvements.";
        scoreLabel.className = "text-sm font-medium mt-4 text-center text-yellow-600";
    } else {
        scoreCircle.classList.add('score-bad');
        scoreLabel.textContent = "Poor. Major changes required.";
        scoreLabel.className = "text-sm font-medium mt-4 text-center text-red-600";
    }
    
    // Update Feedback
    document.getElementById('overall-feedback').textContent = data.overallFeedback || "No general feedback provided.";
    
    // Update Issues list (Combining missing sections and formatting issues)
    const issuesList = document.getElementById('issues-list');
    issuesList.innerHTML = '';
    
    const issues = [...(data.missingSections || []), ...(data.formattingIssues || [])];
    
    if(issues.length === 0) {
        issuesList.innerHTML = '<li class="text-green-600">No major issues found!</li>';
    } else {
        issues.forEach(issue => {
            const li = document.createElement('li');
            li.textContent = issue;
            issuesList.appendChild(li);
        });
    }
    
    // Update Keywords
    const keywordsList = document.getElementById('keywords-list');
    keywordsList.innerHTML = '';
    
    const keywords = data.keywordSuggestions || [];
    if(keywords.length === 0) {
        keywordsList.innerHTML = '<span class="text-sm text-gray-500">None suggested.</span>';
    } else {
        keywords.forEach(kw => {
            const span = document.createElement('span');
            span.className = "bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium border border-green-100";
            span.textContent = kw;
            keywordsList.appendChild(span);
        });
    }
}

window.resetAnalyzer = () => {
    resultsSection.classList.add('hidden');
    uploadSection.classList.remove('hidden');
    dropZone.classList.remove('hidden');
    loadingIndicator.classList.add('hidden');
    fileInput.value = '';
};
