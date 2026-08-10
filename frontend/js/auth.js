import { auth, db, isDemoAuth } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    updateProfile 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// DOM Elements
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const errorMsg = document.getElementById('error-message');

// Helper to show errors
function showError(msg) {
    if (errorMsg) {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
    }
}

// Handle Registration
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btn = document.getElementById('register-btn');
        
        try {
            btn.disabled = true;
            btn.innerHTML = '<i class="ph ph-spinner animate-spin"></i> Creating account...';
            
            if (isDemoAuth) {
                // Mock registration delay
                await new Promise(r => setTimeout(r, 1000));
                localStorage.setItem("demo_user", JSON.stringify({ displayName: name, email: email }));
                window.location.href = 'dashboard.html';
                return;
            }

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // Update profile with name
            await updateProfile(user, { displayName: name });
            
            // Create user document in Firestore
            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                email: user.email,
                displayName: name,
                createdAt: new Date().toISOString()
            });
            
            window.location.href = 'dashboard.html';
        } catch (error) {
            console.error(error);
            showError(error.message.replace('Firebase: ', ''));
            btn.disabled = false;
            btn.textContent = 'Create Account';
        }
    });
}

// Handle Login
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btn = document.getElementById('login-btn');
        
        try {
            btn.disabled = true;
            btn.innerHTML = '<i class="ph ph-spinner animate-spin"></i> Signing in...';
            
            if (isDemoAuth) {
                // Mock login delay
                await new Promise(r => setTimeout(r, 1000));
                localStorage.setItem("demo_user", JSON.stringify({ displayName: "Demo User", email: email }));
                window.location.href = 'dashboard.html';
                return;
            }

            await signInWithEmailAndPassword(auth, email, password);
            window.location.href = 'dashboard.html';
        } catch (error) {
            console.error(error);
            showError("Invalid email or password.");
            btn.disabled = false;
            btn.textContent = 'Sign In';
        }
    });
}

// Auth State Observer for Protected Routes
// If on a protected page (like dashboard) and not logged in, redirect to login
const protectedRoutes = ['dashboard.html', 'resume-builder.html', 'resume-analyzer.html', 'job-match.html', 'cover-letter.html', 'profile.html', 'settings.html', 'templates.html', 'my-resumes.html'];
const path = window.location.pathname.split('/').pop();

if (protectedRoutes.includes(path) || path === '') {
    if (isDemoAuth) {
        // Mock auth state observer
        const demoUser = JSON.parse(localStorage.getItem("demo_user"));
        if (!demoUser && protectedRoutes.includes(path)) {
            window.location.href = 'login.html';
        } else if (demoUser) {
            window.currentUser = demoUser;
            const userNameEl = document.getElementById('user-name-display');
            if (userNameEl) userNameEl.textContent = demoUser.displayName || demoUser.email;
        }
    } else {
        onAuthStateChanged(auth, (user) => {
            if (!user && protectedRoutes.includes(path)) {
                window.location.href = 'login.html';
            } else if (user) {
                window.currentUser = user;
                const userNameEl = document.getElementById('user-name-display');
                if (userNameEl) userNameEl.textContent = user.displayName || user.email;
            }
        });
    }
}

// Global logout function
window.handleLogout = async () => {
    try {
        if (isDemoAuth) {
            localStorage.removeItem("demo_user");
            window.location.href = 'login.html';
            return;
        }
        await signOut(auth);
        window.location.href = 'login.html';
    } catch (error) {
        console.error("Logout Error:", error);
    }
};
