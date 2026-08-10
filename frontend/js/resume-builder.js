import { generateSummaryAPI, improveBulletAPI, suggestSkillsAPI } from './api.js';

// Global state to store multiple entries
let experienceCount = 0;
let educationCount = 0;

// Initialize forms on load
document.addEventListener('DOMContentLoaded', () => {
    addExperience();
    addEducation();
    updatePreview();
    
    // Setup Mobile Preview Toggle
    const toggleBtn = document.getElementById('toggle-preview-btn');
    const closeBtn = document.getElementById('close-preview-btn');
    const previewContainer = document.getElementById('preview-container');
    
    if(toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            previewContainer.classList.remove('hidden');
            previewContainer.classList.add('flex');
        });
    }
    if(closeBtn) {
        closeBtn.addEventListener('click', () => {
            previewContainer.classList.add('hidden');
            previewContainer.classList.remove('flex');
        });
    }

    // Setup PDF Download
    const downloadBtn = document.getElementById('download-pdf-btn');
    if(downloadBtn) {
        downloadBtn.addEventListener('click', downloadPDF);
    }
});

function addExperience() {
    experienceCount++;
    const id = experienceCount;
    const container = document.getElementById('experience-list');
    
    const div = document.createElement('div');
    div.className = 'p-4 border border-gray-200 rounded-lg bg-gray-50 relative';
    div.id = `exp-${id}`;
    
    div.innerHTML = `
        <button type="button" onclick="removeElement('exp-${id}')" class="absolute top-2 right-2 text-gray-400 hover:text-red-500">
            <i class="ph ph-trash"></i>
        </button>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
                <label class="block text-xs text-gray-600 mb-1">Company</label>
                <input type="text" id="exp-company-${id}" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
            <div>
                <label class="block text-xs text-gray-600 mb-1">Position</label>
                <input type="text" id="exp-position-${id}" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
            <div>
                <label class="block text-xs text-gray-600 mb-1">Start Date</label>
                <input type="text" id="exp-start-${id}" placeholder="MM/YYYY" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
            <div>
                <label class="block text-xs text-gray-600 mb-1">End Date</label>
                <input type="text" id="exp-end-${id}" placeholder="Present or MM/YYYY" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
            <div class="sm:col-span-2">
                <label class="block text-xs text-gray-600 mb-1 flex justify-between">
                    Responsibilities/Achievements
                    <button type="button" class="text-purple-600 hover:text-purple-800 text-xs flex items-center gap-1" onclick="improveBullet(this, 'exp-desc-${id}')"><i class="ph ph-sparkle"></i> Improve</button>
                </label>
                <textarea id="exp-desc-${id}" rows="3" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" placeholder="- Developed..." oninput="updatePreview()"></textarea>
            </div>
        </div>
    `;
    container.appendChild(div);
}

function addEducation() {
    educationCount++;
    const id = educationCount;
    const container = document.getElementById('education-list');
    
    const div = document.createElement('div');
    div.className = 'p-4 border border-gray-200 rounded-lg bg-gray-50 relative';
    div.id = `edu-${id}`;
    
    div.innerHTML = `
        <button type="button" onclick="removeElement('edu-${id}')" class="absolute top-2 right-2 text-gray-400 hover:text-red-500">
            <i class="ph ph-trash"></i>
        </button>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
                <label class="block text-xs text-gray-600 mb-1">Institution</label>
                <input type="text" id="edu-inst-${id}" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
            <div>
                <label class="block text-xs text-gray-600 mb-1">Degree</label>
                <input type="text" id="edu-deg-${id}" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
            <div>
                <label class="block text-xs text-gray-600 mb-1">Graduation Year</label>
                <input type="text" id="edu-year-${id}" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
            <div>
                <label class="block text-xs text-gray-600 mb-1">Score (GPA/%)</label>
                <input type="text" id="edu-score-${id}" class="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-primary" oninput="updatePreview()">
            </div>
        </div>
    `;
    container.appendChild(div);
}

function removeElement(id) {
    const el = document.getElementById(id);
    if(el) el.remove();
    updatePreview();
}

function updatePreview() {
    const previewDoc = document.getElementById('resume-preview-doc');
    
    // Get Basic Info
    const fullName = document.getElementById('fullName').value || 'Your Name';
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const location = document.getElementById('location').value;
    const linkedin = document.getElementById('linkedin').value;
    const github = document.getElementById('github').value;
    
    const summary = document.getElementById('summary').value;
    const skills = document.getElementById('skills').value;
    
    // Build contact info array
    let contactInfoHTML = '';
    if(email) contactInfoHTML += `<span>${email}</span>`;
    if(phone) contactInfoHTML += `<span>• ${phone}</span>`;
    if(location) contactInfoHTML += `<span>• ${location}</span>`;
    if(linkedin) contactInfoHTML += `<span>• ${linkedin}</span>`;
    if(github) contactInfoHTML += `<span>• ${github}</span>`;

    let html = `
        <div style="text-align: center;">
            <h1 style="border:none; padding:0; margin-bottom:5px;">${fullName}</h1>
            <div class="contact-info" style="justify-content: center;">
                ${contactInfoHTML}
            </div>
        </div>
    `;

    // Summary
    if(summary) {
        html += `
            <h2>Professional Summary</h2>
            <p style="font-size: 0.95rem; line-height: 1.5;">${summary}</p>
        `;
    }

    // Experience
    let expAdded = false;
    let expHTML = '<h2>Experience</h2>';
    for(let i=1; i<=experienceCount; i++) {
        if(document.getElementById(`exp-${i}`)) {
            const company = document.getElementById(`exp-company-${i}`).value;
            const pos = document.getElementById(`exp-position-${i}`).value;
            const start = document.getElementById(`exp-start-${i}`).value;
            const end = document.getElementById(`exp-end-${i}`).value;
            const desc = document.getElementById(`exp-desc-${i}`).value;
            
            if(company || pos) {
                expAdded = true;
                // Parse description into bullets
                let bullets = '';
                if(desc) {
                    const lines = desc.split('\n');
                    bullets = '<ul>' + lines.map(l => {
                        let text = l.trim().replace(/^-/, '').trim();
                        return text ? `<li>${text}</li>` : '';
                    }).join('') + '</ul>';
                }

                expHTML += `
                    <div class="section-item">
                        <div class="item-header">
                            <span>${pos} at ${company}</span>
                            <span>${start} ${start && end ? '-' : ''} ${end}</span>
                        </div>
                        ${bullets}
                    </div>
                `;
            }
        }
    }
    if(expAdded) html += expHTML;

    // Education
    let eduAdded = false;
    let eduHTML = '<h2>Education</h2>';
    for(let i=1; i<=educationCount; i++) {
        if(document.getElementById(`edu-${i}`)) {
            const inst = document.getElementById(`edu-inst-${i}`).value;
            const deg = document.getElementById(`edu-deg-${i}`).value;
            const year = document.getElementById(`edu-year-${i}`).value;
            const score = document.getElementById(`edu-score-${i}`).value;
            
            if(inst || deg) {
                eduAdded = true;
                eduHTML += `
                    <div class="section-item">
                        <div class="item-header">
                            <span>${inst}</span>
                            <span>${year}</span>
                        </div>
                        <div class="item-sub">${deg} ${score ? `| GPA/Score: ${score}` : ''}</div>
                    </div>
                `;
            }
        }
    }
    if(eduAdded) html += eduHTML;

    // Skills
    if(skills) {
        html += `
            <h2>Skills</h2>
            <p style="font-size: 0.95rem; line-height: 1.5;">${skills}</p>
        `;
    }

    previewDoc.innerHTML = html;
}

// PDF Generation
function downloadPDF() {
    const element = document.getElementById('resume-preview-doc');
    const fullName = document.getElementById('fullName').value || 'Resume';
    
    // Create a clone to ensure it's not scaled during PDF generation
    const clone = element.cloneNode(true);
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.appendChild(clone);
    document.body.appendChild(container);

    const opt = {
        margin:       0,
        filename:     `${fullName.replace(/\s+/g, '_')}_Resume.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    const btn = document.getElementById('download-pdf-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="ph ph-spinner animate-spin"></i> Generating...';

    html2pdf().set(opt).from(clone).save().then(() => {
        document.body.removeChild(container);
        btn.innerHTML = originalText;
    });
}

// Attach to window so HTML inline onclick handlers work
window.addExperience = addExperience;
window.addEducation = addEducation;
window.removeElement = removeElement;
window.updatePreview = updatePreview;
window.downloadPDF = downloadPDF;
window.generateAISummary = generateAISummary;
window.improveBullet = improveBullet;
window.suggestSkills = suggestSkills;

// AI Real Functions
async function generateAISummary() {
    const summaryField = document.getElementById('summary');
    const fullName = document.getElementById('fullName').value;
    const skills = document.getElementById('skills').value;
    const currentVal = summaryField.value;
    
    summaryField.value = "Loading AI response...";
    
    const profileData = `Name: ${fullName}, Skills: ${skills}`;
    const result = await generateSummaryAPI(profileData);
    
    summaryField.value = result;
    updatePreview();
}

async function improveBullet(btn, textareaId) {
    const textarea = document.getElementById(textareaId);
    const originalBtnHTML = btn.innerHTML;
    
    if(!textarea.value.trim()) {
        alert("Please write something first before improving.");
        return;
    }

    btn.innerHTML = '<i class="ph ph-spinner animate-spin"></i>';
    
    const result = await improveBulletAPI(textarea.value);
    textarea.value = result;
    
    btn.innerHTML = originalBtnHTML;
    updatePreview();
}

async function suggestSkills() {
    const skillsField = document.getElementById('skills');
    
    const original = skillsField.value;
    skillsField.value = "Analyzing...";
    
    // We would fetch the whole resume text from preview ideally
    const resumeText = document.getElementById('resume-preview-doc').innerText;
    
    const result = await suggestSkillsAPI(resumeText);
    
    if(result && result.recommended && result.recommended.length > 0) {
        const additions = result.recommended.join(", ");
        skillsField.value = original ? original + ", " + additions : additions;
    } else {
        skillsField.value = original;
        alert("Could not generate skill suggestions.");
    }
    
    updatePreview();
}
