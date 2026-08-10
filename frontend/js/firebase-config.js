import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// TODO: Replace with your actual Firebase config
// In a real production setup, these would be injected during build, but for a simple frontend, 
// they are placed here. DO NOT push real production keys to a public repo.
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Check if we are in demo mode
export const isDemoAuth = firebaseConfig.apiKey === "YOUR_API_KEY";

let app, auth, db;

if (!isDemoAuth) {
    // Initialize real Firebase
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
} else {
    console.warn("Using Dummy Firebase Config. Auth will be mocked.");
    auth = {
        currentUser: { uid: "demo123", email: "demo@resumex.ai", displayName: "Demo User" }
    };
    db = {};
}

export { auth, db };
