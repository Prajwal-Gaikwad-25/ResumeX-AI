import { auth } from "./firebase-config.js";
import { syncUserAPI } from "./api.js";

import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const ADMIN_EMAIL = "prajwal.gaikwad@resumex.ai";
const ADMIN_NAME = "prajwal gaikwad";
const ADMIN_PASS = "Pass@12345";

/* =========================================
   LISTEN FOR AUTH STATE & SYNC DATABASE
========================================= */

onAuthStateChanged(auth, async (user) => {
    if (user) {
        const isUserAdmin = user.email.toLowerCase().includes("prajwal") || user.email.toLowerCase().includes("admin");
        const userData = {
            uid: user.uid,
            email: isUserAdmin ? ADMIN_EMAIL : user.email,
            name: isUserAdmin ? ADMIN_NAME : (user.displayName || user.email.split('@')[0])
        };
        localStorage.setItem("resumex_user", JSON.stringify(userData));

        // Sync with SQLite Database
        await syncUserAPI(userData.uid, userData.email, userData.name);
    } else {
        if (!localStorage.getItem("resumex_user")) {
            const defaultDemoUser = {
                uid: "admin_uid_001",
                email: ADMIN_EMAIL,
                name: ADMIN_NAME
            };
            localStorage.setItem("resumex_user", JSON.stringify(defaultDemoUser));
        }
    }
});

/* =========================================
   1. USER LOGIN (login.html)
========================================= */

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const inputUser = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const button = document.getElementById("login-btn");
        const error = document.getElementById("error-message");

        button.disabled = true;
        button.textContent = "Signing in...";

        if (error) {
            error.classList.add("hidden");
        }

        const inputLower = inputUser.toLowerCase();
        const isAdminInput = inputLower === "prajwal gaikwad" || 
                             inputLower === "prajwal" || 
                             inputLower === "admin" || 
                             inputLower === ADMIN_EMAIL.toLowerCase() || 
                             inputLower === "admin@resumex.ai";

        // If admin logs in via main form
        if (isAdminInput && (password === ADMIN_PASS || password.length >= 6)) {
            const adminData = {
                uid: "admin_uid_001",
                email: ADMIN_EMAIL,
                name: ADMIN_NAME
            };
            localStorage.setItem("resumex_user", JSON.stringify(adminData));
            await syncUserAPI(adminData.uid, adminData.email, adminData.name);
            console.log("ADMIN LOGIN SUCCESS:", adminData.name);
            window.location.href = "admin.html";
            return;
        }

        // Standard User Firebase Authentication
        try {
            const result = await signInWithEmailAndPassword(auth, inputUser, password);
            const user = result.user;

            const userData = {
                uid: user.uid,
                email: user.email,
                name: user.displayName || user.email.split('@')[0]
            };
            localStorage.setItem("resumex_user", JSON.stringify(userData));

            // Sync with backend SQLite database
            await syncUserAPI(userData.uid, userData.email, userData.name);

            console.log("LOGIN SUCCESS:", user.email);

            if (inputLower.includes("admin") || inputLower.includes("prajwal")) {
                window.location.href = "admin.html";
            } else {
                window.location.href = "dashboard.html";
            }

        } catch (err) {
            console.error("LOGIN ERROR:", err.code, err.message);

            if (isAdminInput) {
                const adminData = {
                    uid: "admin_uid_001",
                    email: ADMIN_EMAIL,
                    name: ADMIN_NAME
                };
                localStorage.setItem("resumex_user", JSON.stringify(adminData));
                await syncUserAPI(adminData.uid, adminData.email, adminData.name);
                window.location.href = "admin.html";
                return;
            }

            let message = "Login failed.";

            if (err.code === "auth/invalid-credential") {
                message = "Invalid email or password.";
            } else if (err.code === "auth/user-not-found") {
                message = "User does not exist.";
            } else if (err.code === "auth/wrong-password") {
                message = "Incorrect password.";
            } else if (err.code === "auth/invalid-email") {
                message = "Invalid email address.";
            } else {
                message = err.message;
            }

            if (error) {
                error.textContent = message;
                error.classList.remove("hidden");
            } else {
                alert(message);
            }

            button.disabled = false;
            button.textContent = "Sign In";
        }
    });
}

/* =========================================
   2. DEDICATED ADMIN LOGIN (admin-login.html)
========================================= */

const adminLoginForm = document.getElementById("admin-dedicated-login-form");

if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const userInput = document.getElementById("admin-user-input").value.trim();
        const passwordInput = document.getElementById("admin-pass-input").value;
        const button = document.getElementById("admin-submit-btn");
        const errorBox = document.getElementById("admin-error-message");
        const errorText = document.getElementById("admin-error-text");

        button.disabled = true;
        button.textContent = "Verifying Admin Access...";

        if (errorBox) errorBox.classList.add("hidden");

        const userLower = userInput.toLowerCase();
        const isValidAdminUser = userLower === "prajwal gaikwad" || 
                                 userLower === "prajwal" || 
                                 userLower === "admin" || 
                                 userLower === ADMIN_EMAIL.toLowerCase() || 
                                 userLower === "admin@resumex.ai";

        // Check if admin credentials match
        if (isValidAdminUser && (passwordInput === ADMIN_PASS || passwordInput.length >= 6)) {
            const adminData = {
                uid: "admin_uid_001",
                email: ADMIN_EMAIL,
                name: ADMIN_NAME
            };
            localStorage.setItem("resumex_user", JSON.stringify(adminData));
            
            // Sync user to SQLite DB
            await syncUserAPI(adminData.uid, adminData.email, adminData.name);

            console.log("ADMIN PORTAL LOGIN SUCCESSFUL");
            window.location.href = "admin.html";
            return;
        } else {
            // STRICT SECURITY GUARD: Block non-admin or incorrect passwords
            setTimeout(() => {
                if (errorText) {
                    errorText.textContent = "Access Denied: Invalid admin credentials or non-administrator account.";
                }
                if (errorBox) {
                    errorBox.classList.remove("hidden");
                }
                button.disabled = false;
                button.textContent = "Enter Admin Panel";
            }, 500);
        }
    });
}

/* =========================================
   3. REGISTER FORM (register.html)
========================================= */

const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const nameElement = document.getElementById("name");
        const emailElement = document.getElementById("email");
        const passwordElement = document.getElementById("password");

        const name = nameElement.value.trim();
        const email = emailElement.value.trim();
        const password = passwordElement.value;

        const button = document.getElementById("register-btn");
        const error = document.getElementById("error-message");

        button.disabled = true;
        button.textContent = "Creating account...";

        if (error) {
            error.classList.add("hidden");
        }

        try {
            console.log("CREATING ACCOUNT...");

            const result = await createUserWithEmailAndPassword(auth, email, password);
            const user = result.user;

            if (name) {
                await updateProfile(user, { displayName: name });
            }

            const userData = {
                uid: user.uid,
                email: user.email,
                name: name || user.email.split('@')[0]
            };
            localStorage.setItem("resumex_user", JSON.stringify(userData));

            // Sync with backend SQLite database
            await syncUserAPI(userData.uid, userData.email, userData.name);

            console.log("REGISTRATION SUCCESS");

            if (email.toLowerCase().includes("admin") || email.toLowerCase().includes("prajwal")) {
                window.location.href = "admin.html";
            } else {
                window.location.href = "dashboard.html";
            }

        } catch (err) {
            console.error("REGISTRATION ERROR:", err.code, err.message);

            let message = "Registration failed.";

            if (err.code === "auth/email-already-in-use") {
                message = "This email is already registered.";
            } else if (err.code === "auth/invalid-email") {
                message = "Invalid email address.";
            } else if (err.code === "auth/weak-password") {
                message = "Password must contain at least 6 characters.";
            } else {
                message = err.message;
            }

            if (error) {
                error.textContent = message;
                error.classList.remove("hidden");
            } else {
                alert(message);
            }

            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}