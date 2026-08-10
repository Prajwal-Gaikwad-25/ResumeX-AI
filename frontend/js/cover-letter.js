import { generateCoverLetterAPI } from './api.js';

const generateBtn = document.getElementById('generate-cl-btn');
const copyBtn = document.getElementById('copy-btn');
const outputField = document.getElementById('cl-output');
const loadingOverlay = document.getElementById('cl-loading');

if(generateBtn) {
    generateBtn.addEventListener('click', async () => {
        const name = document.getElementById('cl-name').value.trim();
        const company = document.getElementById('cl-company').value.trim();
        const title = document.getElementById('cl-jobtitle').value.trim();
        const resume = document.getElementById('cl-resume').value.trim();
        const jd = document.getElementById('cl-jd').value.trim();
        
        if(!name || !company || !title || !resume || !jd) {
            alert("Please fill in all fields to generate a highly tailored cover letter.");
            return;
        }
        
        generateBtn.disabled = true;
        generateBtn.classList.add('opacity-50');
        loadingOverlay.classList.remove('hidden');
        outputField.readOnly = true;
        
        try {
            const letter = await generateCoverLetterAPI(resume, jd, title, company, name);
            outputField.value = letter;
            outputField.readOnly = false; // Allow manual editing
        } catch(e) {
            console.error(e);
            alert("Error generating cover letter.");
        } finally {
            generateBtn.disabled = false;
            generateBtn.classList.remove('opacity-50');
            loadingOverlay.classList.add('hidden');
        }
    });
}

if(copyBtn) {
    copyBtn.addEventListener('click', () => {
        if(!outputField.value) return;
        
        outputField.select();
        document.execCommand('copy');
        
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="ph ph-check"></i> Copied!';
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    });
}
