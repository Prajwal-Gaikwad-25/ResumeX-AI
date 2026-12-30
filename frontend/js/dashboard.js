/**
 * ResumeX AI - Main Dashboard Controller (dashboard.js)
 * Updates user name display, loads saved resumes, and syncs user info.
 */

document.addEventListener("DOMContentLoaded", () => {
    initDashboard();
});

function initDashboard() {
    const stored = localStorage.getItem("resumex_user");
    const userNameDisplay = document.getElementById("user-name-display");

    if (stored) {
        try {
            const user = JSON.parse(stored);
            if (userNameDisplay) {
                userNameDisplay.textContent = user.name || user.email || "User";
            }
        } catch (e) {}
    } else {
        if (userNameDisplay) {
            userNameDisplay.textContent = "Guest User";
        }
    }
}

window.handleLogout = function() {
    localStorage.removeItem("resumex_user");
    window.location.href = "login.html";
};
