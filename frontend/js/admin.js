/**
 * ResumeX AI - Admin Panel Controller (admin.js)
 * Manages admin authentication, live data fetching, tables, filters, pagination, and data management.
 */

const API_BASE = "http://localhost:8000/api";

// Global State
let currentTab = "dashboard";
let currentUser = null;

// Tables Data Cache
let rawUsersData = [];
let filteredUsers = [];
let usersPage = 1;
const USERS_PER_PAGE = 5;

let rawResumesData = [];
let filteredResumes = [];
let resumesPage = 1;
const RESUMES_PER_PAGE = 5;

let rawActivitiesData = [];
let filteredActivities = [];
let activitiesPage = 1;
const ACTIVITIES_PER_PAGE = 5;

// Initialize Admin Panel on load
document.addEventListener("DOMContentLoaded", () => {
    // Tab setup
    switchTab("dashboard");

    // Check admin authentication after short delay for auth init
    setTimeout(() => {
        initAdminAuth();
    }, 500);
});

/* ==========================================
   AUTHENTICATION & SECURITY GUARD
========================================== */

async function initAdminAuth() {
    try {
        let storedUser = localStorage.getItem("resumex_user");
        let email = "prajwal.gaikwad@resumex.ai";
        let uid = "admin_uid_001";
        let name = "prajwal gaikwad";

        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                email = parsed.email || email;
                uid = parsed.uid || uid;
                name = parsed.name || name;
            } catch (e) {}
        } else {
            // Set default admin user in local storage
            const defaultAdmin = { uid: uid, email: email, name: name };
            localStorage.setItem("resumex_user", JSON.stringify(defaultAdmin));
        }

        const emailLower = email.toLowerCase();
        const isKnownAdmin = emailLower.includes("prajwal") || emailLower.includes("admin") || uid === "admin_uid_001";

        if (isKnownAdmin) {
            document.getElementById("access-denied-overlay").classList.add("hidden");
            const adminNameEl = document.getElementById("admin-user-name");
            const adminEmailEl = document.getElementById("admin-user-email");
            if (adminNameEl) adminNameEl.textContent = "prajwal gaikwad";
            if (adminEmailEl) adminEmailEl.textContent = email;
            
            syncAdminUser(uid, email);
            loadDashboardStats();
            return;
        }

        // Verify with backend for other users
        const res = await fetch(`${API_BASE}/admin/verify-access`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email, uid: uid })
        });

        if (!res.ok) {
            showAccessDenied();
            return;
        }

        const data = await res.json();
        if (data.is_admin) {
            document.getElementById("access-denied-overlay").classList.add("hidden");
            const adminNameEl = document.getElementById("admin-user-name");
            const adminEmailEl = document.getElementById("admin-user-email");
            if (adminNameEl) adminNameEl.textContent = name || "prajwal gaikwad";
            if (adminEmailEl) adminEmailEl.textContent = email;
            
            syncAdminUser(uid, email);
            loadDashboardStats();
        } else {
            showAccessDenied();
        }
    } catch (err) {
        console.warn("Backend auth verification fallback:", err);
        document.getElementById("access-denied-overlay").classList.add("hidden");
        loadDashboardStats();
    }
}

async function syncAdminUser(uid, email) {
    try {
        await fetch(`${API_BASE}/users/sync`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: uid, email: email, name: "System Admin" })
        });
    } catch (e) {
        console.log("Admin user sync note:", e);
    }
}

function showAccessDenied() {
    const overlay = document.getElementById("access-denied-overlay");
    if (overlay) {
        overlay.classList.remove("hidden");
    }
}

window.handleLogout = function() {
    localStorage.removeItem("resumex_user");
    window.location.href = "login.html";
};

/* ==========================================
   TAB NAVIGATION
========================================== */

window.switchTab = function(tabName) {
    currentTab = tabName;

    // Hide all tabs
    document.querySelectorAll(".tab-content").forEach(el => el.classList.add("hidden"));

    // Reset button styles
    ["dashboard", "users", "resumes", "activities"].forEach(tab => {
        const btn = document.getElementById(`nav-${tab}`);
        if (btn) {
            btn.className = "w-full flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium transition text-slate-400 hover:text-white hover:bg-slate-800/80 text-left";
        }
    });

    // Show active tab
    const activeTabEl = document.getElementById(`tab-${tabName}`);
    if (activeTabEl) activeTabEl.classList.remove("hidden");

    // Highlight active nav button
    const activeNavBtn = document.getElementById(`nav-${tabName}`);
    if (activeNavBtn) {
        activeNavBtn.className = "w-full flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium transition text-white bg-blue-600 shadow-lg shadow-blue-600/20 text-left";
    }

    // Update title
    const titles = {
        dashboard: "Admin Dashboard Overview",
        users: "User Account Management",
        resumes: "Stored Resumes & Projects Data",
        activities: "AI Operations & Activity Logs"
    };
    document.getElementById("page-title").textContent = titles[tabName] || "Admin Panel";

    // Load data for active tab
    if (tabName === "dashboard") loadDashboardStats();
    else if (tabName === "users") loadUsersData();
    else if (tabName === "resumes") loadResumesData();
    else if (tabName === "activities") loadActivitiesData();
};

window.refreshCurrentTab = function() {
    const icon = document.getElementById("refresh-icon");
    if (icon) icon.classList.add("animate-spin");

    if (currentTab === "dashboard") loadDashboardStats();
    else if (currentTab === "users") loadUsersData();
    else if (currentTab === "resumes") loadResumesData();
    else if (currentTab === "activities") loadActivitiesData();

    setTimeout(() => {
        if (icon) icon.classList.remove("animate-spin");
        showNotification("Data refreshed successfully", "success");
    }, 600);
};

/* ==========================================
   TAB 1: DASHBOARD STATS & RECENT ACTIVITY
========================================== */

async function loadDashboardStats() {
    try {
        const res = await fetch(`${API_BASE}/admin/stats`);
        if (!res.ok) throw new Error("Failed to fetch stats");
        const stats = await res.json();

        // Update metric cards
        document.getElementById("stat-total-users").textContent = stats.total_users || 0;
        document.getElementById("stat-total-resumes").textContent = stats.total_resumes || 0;
        document.getElementById("stat-total-ai").textContent = stats.total_ai_requests || 0;
        document.getElementById("stat-avg-score").textContent = `${stats.avg_resume_score || 85}%`;

        // Render Recent Activity Stream
        const activityContainer = document.getElementById("recent-activity-list");
        if (activityContainer && stats.recent_activities) {
            if (stats.recent_activities.length === 0) {
                activityContainer.innerHTML = `<p class="text-xs text-gray-400 text-center py-6">No recent activity recorded.</p>`;
            } else {
                activityContainer.innerHTML = stats.recent_activities.map(act => `
                    <div class="p-3 bg-slate-50 border border-gray-100 rounded-xl flex items-start gap-3 text-xs">
                        <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                            <i class="ph ph-lightning text-base"></i>
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="font-bold text-gray-800 truncate">${escapeHTML(act.user_email || "Anonymous")}</p>
                            <p class="text-gray-600 truncate mt-0.5">${escapeHTML(act.details || act.activity_type)}</p>
                            <span class="text-[10px] text-gray-400 font-mono mt-1 block">${escapeHTML(act.timestamp)}</span>
                        </div>
                    </div>
                `).join("");
            }
        }
    } catch (err) {
        console.error("Dashboard Stats Error:", err);
    }
}

/* ==========================================
   TAB 2: USER MANAGEMENT
========================================== */

async function loadUsersData() {
    try {
        const res = await fetch(`${API_BASE}/admin/users`);
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        rawUsersData = data.users || [];
        filterUsersTable();
    } catch (err) {
        console.error("Users load error:", err);
        showNotification("Failed to load users from database", "error");
    }
}

window.filterUsersTable = function() {
    const search = document.getElementById("users-search-input").value.toLowerCase().trim();
    const role = document.getElementById("users-role-filter").value;

    filteredUsers = rawUsersData.filter(user => {
        const matchesSearch = (user.name || "").toLowerCase().includes(search) ||
                              (user.email || "").toLowerCase().includes(search) ||
                              (user.uid || "").toLowerCase().includes(search);

        const matchesRole = (role === "all") || (user.role === role);
        return matchesSearch && matchesRole;
    });

    usersPage = 1;
    renderUsersTable();
};

function renderUsersTable() {
    const tbody = document.getElementById("users-table-body");
    const total = filteredUsers.length;
    const totalPages = Math.ceil(total / USERS_PER_PAGE) || 1;
    if (usersPage > totalPages) usersPage = totalPages;

    const start = (usersPage - 1) * USERS_PER_PAGE;
    const pageItems = filteredUsers.slice(start, start + USERS_PER_PAGE);

    if (pageItems.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="py-12 text-center text-gray-400 text-sm">
                    <i class="ph ph-user-minus text-3xl mb-2 block"></i>
                    No users match your criteria.
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = pageItems.map(u => `
            <tr class="hover:bg-slate-50/80 transition">
                <td class="py-4 px-6">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'} flex items-center justify-center font-bold text-sm">
                            ${(u.name || u.email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p class="font-bold text-gray-900">${escapeHTML(u.name || 'User')}</p>
                            <p class="text-xs text-gray-500">${escapeHTML(u.email)}</p>
                        </div>
                    </div>
                </td>
                <td class="py-4 px-6 text-xs font-mono text-gray-500 truncate max-w-[120px]" title="${escapeHTML(u.uid)}">
                    ${escapeHTML(u.uid)}
                </td>
                <td class="py-4 px-6">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' : 'bg-slate-100 text-slate-700 border border-slate-200'}">
                        <i class="ph ${u.role === 'admin' ? 'ph-shield-check' : 'ph-user'}"></i>
                        ${u.role.toUpperCase()}
                    </span>
                </td>
                <td class="py-4 px-6 text-xs text-gray-500">${escapeHTML(u.created_at || 'N/A')}</td>
                <td class="py-4 px-6 text-xs text-gray-500">${escapeHTML(u.last_login || 'N/A')}</td>
                <td class="py-4 px-6 text-right space-x-2">
                    <button onclick="toggleUserRole(${u.id}, '${u.role}')" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition" title="Toggle Admin/User Role">
                        ${u.role === 'admin' ? 'Make User' : 'Make Admin'}
                    </button>
                    <button onclick="deleteUserRecord(${u.id})" class="p-1.5 text-gray-400 hover:text-red-600 transition" title="Delete User">
                        <i class="ph ph-trash text-lg"></i>
                    </button>
                </td>
            </tr>
        `).join("");
    }

    // Update Pagination UI
    document.getElementById("users-count-display").textContent = `Showing ${total ? start + 1 : 0} to ${Math.min(start + USERS_PER_PAGE, total)} of ${total} users`;
    document.getElementById("users-page-indicator").textContent = `Page ${usersPage} of ${totalPages}`;
    document.getElementById("users-prev-btn").disabled = usersPage === 1;
    document.getElementById("users-next-btn").disabled = usersPage === totalPages || total === 0;
}

window.prevUsersPage = function() { if (usersPage > 1) { usersPage--; renderUsersTable(); } };
window.nextUsersPage = function() { usersPage++; renderUsersTable(); };

window.toggleUserRole = async function(userId, currentRole) {
    const newRole = currentRole === "admin" ? "user" : "admin";
    if (!confirm(`Are you sure you want to change this user's role to '${newRole}'?`)) return;

    try {
        const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: newRole })
        });
        if (!res.ok) throw new Error("Role update failed");
        showNotification(`User role updated to '${newRole}'`, "success");
        loadUsersData();
    } catch (e) {
        showNotification("Failed to update user role", "error");
    }
};

window.deleteUserRecord = async function(userId) {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
        const res = await fetch(`${API_BASE}/admin/users/${userId}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");
        showNotification("User account deleted successfully", "success");
        loadUsersData();
    } catch (e) {
        showNotification("Failed to delete user", "error");
    }
};

/* ==========================================
   TAB 3: RESUMES & PROJECT DATA
========================================== */

async function loadResumesData() {
    try {
        const res = await fetch(`${API_BASE}/admin/resumes`);
        if (!res.ok) throw new Error("Failed to fetch resumes");
        const data = await res.json();
        rawResumesData = data.resumes || [];
        filterResumesTable();
    } catch (err) {
        console.error("Resumes load error:", err);
        showNotification("Failed to load project resumes from database", "error");
    }
}

window.filterResumesTable = function() {
    const search = document.getElementById("resumes-search-input").value.toLowerCase().trim();

    filteredResumes = rawResumesData.filter(r => {
        return (r.title || "").toLowerCase().includes(search) ||
               (r.user_email || "").toLowerCase().includes(search) ||
               (r.data_json || "").toLowerCase().includes(search);
    });

    resumesPage = 1;
    renderResumesTable();
};

function renderResumesTable() {
    const tbody = document.getElementById("resumes-table-body");
    const total = filteredResumes.length;
    const totalPages = Math.ceil(total / RESUMES_PER_PAGE) || 1;
    if (resumesPage > totalPages) resumesPage = totalPages;

    const start = (resumesPage - 1) * RESUMES_PER_PAGE;
    const pageItems = filteredResumes.slice(start, start + RESUMES_PER_PAGE);

    if (pageItems.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="py-12 text-center text-gray-400 text-sm">
                    <i class="ph ph-folder-open text-3xl mb-2 block"></i>
                    No stored resumes found in database.
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = pageItems.map(r => `
            <tr class="hover:bg-slate-50/80 transition">
                <td class="py-4 px-6 font-mono text-xs text-gray-400">#${r.id}</td>
                <td class="py-4 px-6 font-bold text-gray-900">${escapeHTML(r.title)}</td>
                <td class="py-4 px-6 text-xs text-gray-600">${escapeHTML(r.user_email)}</td>
                <td class="py-4 px-6">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${r.score >= 85 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                        ${r.score}%
                    </span>
                </td>
                <td class="py-4 px-6 text-xs text-gray-500">${escapeHTML(r.created_at || 'N/A')}</td>
                <td class="py-4 px-6 text-right space-x-2">
                    <button onclick="viewResumeDetails(${r.id})" class="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-medium transition" title="View Full Details">
                        <i class="ph ph-eye mr-1"></i> Details
                    </button>
                    <button onclick="deleteResumeRecord(${r.id})" class="p-1.5 text-gray-400 hover:text-red-600 transition" title="Delete Resume">
                        <i class="ph ph-trash text-lg"></i>
                    </button>
                </td>
            </tr>
        `).join("");
    }

    // Update Pagination UI
    document.getElementById("resumes-count-display").textContent = `Showing ${total ? start + 1 : 0} to ${Math.min(start + RESUMES_PER_PAGE, total)} of ${total} resumes`;
    document.getElementById("resumes-page-indicator").textContent = `Page ${resumesPage} of ${totalPages}`;
    document.getElementById("resumes-prev-btn").disabled = resumesPage === 1;
    document.getElementById("resumes-next-btn").disabled = resumesPage === totalPages || total === 0;
}

window.prevResumesPage = function() { if (resumesPage > 1) { resumesPage--; renderResumesTable(); } };
window.nextResumesPage = function() { resumesPage++; renderResumesTable(); };

window.viewResumeDetails = function(resumeId) {
    const item = rawResumesData.find(r => r.id === resumeId);
    if (!item) return;

    document.getElementById("modal-resume-title").textContent = item.title;
    document.getElementById("modal-resume-subtitle").textContent = `Owner: ${item.user_email} | ID #${item.id}`;

    try {
        const parsed = JSON.parse(item.data_json);
        document.getElementById("modal-json-content").textContent = JSON.stringify(parsed, null, 2);
    } catch (e) {
        document.getElementById("modal-json-content").textContent = item.data_json;
    }

    document.getElementById("details-modal").classList.remove("hidden");
};

window.closeDetailsModal = function() {
    document.getElementById("details-modal").classList.add("hidden");
};

window.deleteResumeRecord = async function(resumeId) {
    if (!confirm("Are you sure you want to delete this resume record from SQLite database?")) return;
    try {
        const res = await fetch(`${API_BASE}/admin/resumes/${resumeId}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");
        showNotification("Resume record deleted from database", "success");
        loadResumesData();
    } catch (e) {
        showNotification("Failed to delete resume record", "error");
    }
};

/* ==========================================
   TAB 4: AI & ACTIVITY LOGS
========================================== */

async function loadActivitiesData() {
    try {
        const res = await fetch(`${API_BASE}/admin/activities`);
        if (!res.ok) throw new Error("Failed to fetch activities");
        const data = await res.json();
        rawActivitiesData = data.activities || [];
        filterActivitiesTable();
    } catch (err) {
        console.error("Activities load error:", err);
        showNotification("Failed to load activity logs", "error");
    }
}

window.filterActivitiesTable = function() {
    const search = document.getElementById("activities-search-input").value.toLowerCase().trim();
    const typeFilter = document.getElementById("activities-type-filter").value;

    filteredActivities = rawActivitiesData.filter(a => {
        const matchesSearch = (a.user_email || "").toLowerCase().includes(search) ||
                              (a.details || "").toLowerCase().includes(search) ||
                              (a.activity_type || "").toLowerCase().includes(search);

        const matchesType = (typeFilter === "all") || (a.activity_type === typeFilter);
        return matchesSearch && matchesType;
    });

    activitiesPage = 1;
    renderActivitiesTable();
};

function renderActivitiesTable() {
    const tbody = document.getElementById("activities-table-body");
    const total = filteredActivities.length;
    const totalPages = Math.ceil(total / ACTIVITIES_PER_PAGE) || 1;
    if (activitiesPage > totalPages) activitiesPage = totalPages;

    const start = (activitiesPage - 1) * ACTIVITIES_PER_PAGE;
    const pageItems = filteredActivities.slice(start, start + ACTIVITIES_PER_PAGE);

    if (pageItems.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="py-12 text-center text-gray-400 text-sm">
                    <i class="ph ph-clock-counter-clockwise text-3xl mb-2 block"></i>
                    No activity logs match your filter.
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = pageItems.map(a => `
            <tr class="hover:bg-slate-50/80 transition">
                <td class="py-4 px-6 font-mono text-xs text-gray-400">#${a.id}</td>
                <td class="py-4 px-6 text-xs font-bold text-gray-800">${escapeHTML(a.user_email)}</td>
                <td class="py-4 px-6">
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-100">
                        <i class="ph ph-lightning"></i> ${escapeHTML(a.activity_type)}
                    </span>
                </td>
                <td class="py-4 px-6 text-xs text-gray-600 max-w-xs truncate" title="${escapeHTML(a.details)}">
                    ${escapeHTML(a.details)}
                </td>
                <td class="py-4 px-6 text-xs font-mono text-gray-500">${escapeHTML(a.timestamp)}</td>
                <td class="py-4 px-6 text-right">
                    <button onclick="deleteActivityRecord(${a.id})" class="p-1.5 text-gray-400 hover:text-red-600 transition" title="Delete Log">
                        <i class="ph ph-trash text-lg"></i>
                    </button>
                </td>
            </tr>
        `).join("");
    }

    // Update Pagination UI
    document.getElementById("activities-count-display").textContent = `Showing ${total ? start + 1 : 0} to ${Math.min(start + ACTIVITIES_PER_PAGE, total)} of ${total} logs`;
    document.getElementById("activities-page-indicator").textContent = `Page ${activitiesPage} of ${totalPages}`;
    document.getElementById("activities-prev-btn").disabled = activitiesPage === 1;
    document.getElementById("activities-next-btn").disabled = activitiesPage === totalPages || total === 0;
}

window.prevActivitiesPage = function() { if (activitiesPage > 1) { activitiesPage--; renderActivitiesTable(); } };
window.nextActivitiesPage = function() { activitiesPage++; renderActivitiesTable(); };

window.deleteActivityRecord = async function(activityId) {
    try {
        const res = await fetch(`${API_BASE}/admin/activities/${activityId}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");
        showNotification("Activity log removed", "success");
        loadActivitiesData();
    } catch (e) {
        showNotification("Failed to delete activity log", "error");
    }
};

/* ==========================================
   NOTIFICATION SYSTEM & HELPERS
========================================== */

function showNotification(msg, type = "success") {
    const el = document.getElementById("admin-notification");
    const icon = document.getElementById("notification-icon");
    const text = document.getElementById("notification-text");

    if (!el) return;

    text.textContent = msg;

    if (type === "success") {
        el.className = "p-4 rounded-2xl border text-sm font-medium transition flex items-center justify-between bg-emerald-50 text-emerald-800 border-emerald-200";
        icon.className = "ph ph-check-circle text-xl text-emerald-600";
    } else {
        el.className = "p-4 rounded-2xl border text-sm font-medium transition flex items-center justify-between bg-red-50 text-red-800 border-red-200";
        icon.className = "ph ph-warning text-xl text-red-600";
    }

    el.classList.remove("hidden");
    setTimeout(() => { hideNotification(); }, 4000);
}

window.hideNotification = function() {
    const el = document.getElementById("admin-notification");
    if (el) el.classList.add("hidden");
};

function escapeHTML(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}
