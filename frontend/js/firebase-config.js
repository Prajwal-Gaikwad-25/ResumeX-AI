import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyD4uNno6GAh5QZgrfP0vj2_E-bQCDLwEkM",
    authDomain: "resume-x-ai-dataa.firebaseapp.com",
    projectId: "resume-x-ai-dataa",
    storageBucket: "resume-x-ai-dataa.firebasestorage.app",
    messagingSenderId: "434742657620",
    appId: "1:434742657620:web:bb1d7632d24f50b5bfe3c1",
    measurementId: "G-2JKSF575PS"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);