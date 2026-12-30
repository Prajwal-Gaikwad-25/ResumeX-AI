import sqlite3
import os
import json
from datetime import datetime

# Path to SQLite database file inside backend/database
DB_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(DB_DIR, "resumex.db")

ADMIN_EMAIL = "prajwal.gaikwad@resumex.ai"
ADMIN_NAME = "prajwal gaikwad"

def get_db_connection():
    """Establishes and returns a connection to the SQLite database with row dict access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes database tables and seeds default data if tables are empty."""
    os.makedirs(DB_DIR, exist_ok=True)
    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. Users Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        uid TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        name TEXT,
        role TEXT DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 2. Resumes Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS resumes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        user_email TEXT NOT NULL,
        title TEXT NOT NULL,
        data_json TEXT NOT NULL,
        score INTEGER DEFAULT 85,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 3. Activities / AI Requests Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        user_email TEXT NOT NULL,
        activity_type TEXT NOT NULL,
        details TEXT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    conn.commit()

    # Seed initial data if database is brand new
    _seed_initial_data(conn)

    # Ensure admin user is set to prajwal gaikwad
    cursor.execute("""
        UPDATE users SET name = ?, email = ?, role = 'admin'
        WHERE uid = 'admin_uid_001' OR role = 'admin' OR email LIKE '%admin%' OR name LIKE '%admin%'
    """, (ADMIN_NAME, ADMIN_EMAIL))
    conn.commit()

    conn.close()
    print("[SQLite Database] Initialized successfully at:", DB_PATH)

def _seed_initial_data(conn):
    cursor = conn.cursor()

    # Check if users already exist
    cursor.execute("SELECT COUNT(*) as count FROM users")
    count = cursor.fetchone()["count"]
    
    if count == 0:
        print("[SQLite Database] Seeding default admin, users, and project data...")
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # Default Admin Account: prajwal gaikwad
        cursor.execute("""
            INSERT INTO users (uid, email, name, role, created_at, last_login)
            VALUES (?, ?, ?, ?, ?, ?)
        """, ("admin_uid_001", ADMIN_EMAIL, ADMIN_NAME, "admin", now, now))

        # Sample Users
        cursor.execute("""
            INSERT INTO users (uid, email, name, role, created_at, last_login)
            VALUES (?, ?, ?, ?, ?, ?)
        """, ("user_uid_101", "john.doe@gmail.com", "John Doe", "user", now, now))

        cursor.execute("""
            INSERT INTO users (uid, email, name, role, created_at, last_login)
            VALUES (?, ?, ?, ?, ?, ?)
        """, ("user_uid_102", "jane.smith@tech.com", "Jane Smith", "user", now, now))

        # Sample Resumes
        sample_resume_1 = {
            "fullName": "John Doe",
            "email": "john.doe@gmail.com",
            "phone": "+1 (555) 019-2834",
            "summary": "Experienced Full Stack Developer with 4+ years of expertise in React, Python, and cloud architectures.",
            "skills": ["Python", "FastAPI", "React", "Tailwind CSS", "SQLite", "Docker"],
            "experience": [{"company": "TechCorp", "position": "Software Engineer", "duration": "2022 - Present", "description": "Built scalable APIs and frontend user interfaces."}]
        }

        sample_resume_2 = {
            "fullName": "Jane Smith",
            "email": "jane.smith@tech.com",
            "phone": "+1 (555) 392-1049",
            "summary": "Data Scientist & AI Specialist with proven record in machine learning model deployment and data visualization.",
            "skills": ["Python", "PyTorch", "FastAPI", "SQL", "Pandas", "Gemini AI"],
            "experience": [{"company": "DataMind", "position": "Data Analyst", "duration": "2023 - Present", "description": "Analyzed complex datasets and built predictive models."}]
        }

        cursor.execute("""
            INSERT INTO resumes (user_id, user_email, title, data_json, score, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, ("user_uid_101", "john.doe@gmail.com", "Fullstack Developer Resume", json.dumps(sample_resume_1), 88, now, now))

        cursor.execute("""
            INSERT INTO resumes (user_id, user_email, title, data_json, score, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, ("user_uid_102", "jane.smith@tech.com", "AI & Data Science Resume", json.dumps(sample_resume_2), 92, now, now))

        # Sample Activities
        activities = [
            ("user_uid_101", "john.doe@gmail.com", "user_login", "User logged into dashboard"),
            ("user_uid_101", "john.doe@gmail.com", "resume_built", "Created new resume: Fullstack Developer Resume"),
            ("user_uid_101", "john.doe@gmail.com", "summary_generated", "Generated AI Professional Summary"),
            ("user_uid_102", "jane.smith@tech.com", "resume_analyzed", "Analyzed PDF Resume - ATS Score: 92%"),
            ("user_uid_102", "jane.smith@tech.com", "job_match", "Ran Job Match analysis vs Data Analyst JD (85% match)"),
            ("user_uid_102", "jane.smith@tech.com", "cover_letter_generated", "Generated AI Cover Letter for Senior AI Engineer")
        ]

        for uid, email, act_type, details in activities:
            cursor.execute("""
                INSERT INTO activities (user_id, user_email, activity_type, details, timestamp)
                VALUES (?, ?, ?, ?, ?)
            """, (uid, email, act_type, details, now))

        conn.commit()

# --- HELPER DATABASE FUNCTIONS ---

def sync_user(uid: str, email: str, name: str = ""):
    """Syncs user from frontend login/registration into SQLite database."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    cursor.execute("SELECT * FROM users WHERE uid = ? OR email = ?", (uid, email))
    user = cursor.fetchone()

    # Determine if user should be admin based on email or name
    email_clean = email.strip().lower()
    name_clean = name.strip().lower()
    is_admin = (
        email_clean in [ADMIN_EMAIL, "admin@resumex.ai", "admin@resumex.com", "prajwal@resumex.ai"] or
        "prajwal" in name_clean or
        "admin" in email_clean
    )

    role_val = "admin" if is_admin else "user"
    name_val = name if name else (ADMIN_NAME if is_admin else "User")

    if user:
        role = "admin" if is_admin else user["role"]
        cursor.execute("""
            UPDATE users SET email = ?, name = ?, role = ?, last_login = ? WHERE uid = ?
        """, (email, name_val, role, now, uid))
    else:
        cursor.execute("""
            INSERT INTO users (uid, email, name, role, created_at, last_login)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (uid, email, name_val, role_val, now, now))

    conn.commit()
    
    # Return updated user object
    cursor.execute("SELECT * FROM users WHERE uid = ?", (uid,))
    updated_user = dict(cursor.fetchone())
    conn.close()
    return updated_user

def log_activity(user_id: str, user_email: str, activity_type: str, details: str):
    """Logs user action into activities table."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    cursor.execute("""
        INSERT INTO activities (user_id, user_email, activity_type, details, timestamp)
        VALUES (?, ?, ?, ?, ?)
    """, (user_id or "anonymous", user_email or ADMIN_EMAIL, activity_type, details, now))

    conn.commit()
    conn.close()

def save_resume_record(user_id: str, user_email: str, title: str, data: dict, score: int = 85):
    """Saves or updates a resume record in SQLite DB."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    data_str = json.dumps(data)

    cursor.execute("""
        INSERT INTO resumes (user_id, user_email, title, data_json, score, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (user_id, user_email, title, data_str, score, now, now))

    resume_id = cursor.lastrowid
    conn.commit()
    conn.close()

    log_activity(user_id, user_email, "resume_built", f"Saved resume: {title} (ID: #{resume_id})")
    return resume_id

def get_user_resumes(user_id: str):
    """Retrieves all resumes belonging to a user."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM resumes WHERE user_id = ? ORDER BY updated_at DESC", (user_id,))
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows

def get_admin_dashboard_stats():
    """Aggregates system metrics for the Admin Panel Dashboard."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) as count FROM users")
    total_users = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM resumes")
    total_resumes = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM activities")
    total_activities = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM activities WHERE activity_type IN ('summary_generated', 'improved_bullet', 'resume_analyzed', 'job_match', 'cover_letter_generated')")
    total_ai_requests = cursor.fetchone()["count"]

    cursor.execute("SELECT AVG(score) as avg_score FROM resumes")
    avg_score_row = cursor.fetchone()["avg_score"]
    avg_score = round(avg_score_row, 1) if avg_score_row else 85.0

    # Recent activities (last 5)
    cursor.execute("SELECT * FROM activities ORDER BY timestamp DESC LIMIT 5")
    recent_activities = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return {
        "total_users": total_users,
        "total_resumes": total_resumes,
        "total_activities": total_activities,
        "total_ai_requests": total_ai_requests,
        "avg_resume_score": avg_score,
        "recent_activities": recent_activities
    }

def get_admin_users(search: str = "", role_filter: str = ""):
    """Retrieves list of users with search and filter support."""
    conn = get_db_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM users WHERE 1=1"
    params = []

    if search:
        query += " AND (name LIKE ? OR email LIKE ? OR uid LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])

    if role_filter and role_filter != "all":
        query += " AND role = ?"
        params.append(role_filter)

    query += " ORDER BY created_at DESC"

    cursor.execute(query, params)
    users = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return users

def delete_user_by_id(user_id: int):
    """Deletes a user from the database."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()

def update_user_role(user_id: int, new_role: str):
    """Updates user role (user/admin)."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET role = ? WHERE id = ?", (new_role, user_id))
    conn.commit()
    conn.close()

def get_admin_resumes(search: str = ""):
    """Retrieves all stored resume records for Admin Panel."""
    conn = get_db_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM resumes WHERE 1=1"
    params = []

    if search:
        query += " AND (title LIKE ? OR user_email LIKE ? OR data_json LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])

    query += " ORDER BY updated_at DESC"

    cursor.execute(query, params)
    resumes = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return resumes

def delete_resume_by_id(resume_id: int):
    """Deletes a resume record from database."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM resumes WHERE id = ?", (resume_id,))
    conn.commit()
    conn.close()

def get_admin_activities(search: str = "", type_filter: str = ""):
    """Retrieves activity history for Admin Panel."""
    conn = get_db_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM activities WHERE 1=1"
    params = []

    if search:
        query += " AND (user_email LIKE ? OR details LIKE ? OR activity_type LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])

    if type_filter and type_filter != "all":
        query += " AND activity_type = ?"
        params.append(type_filter)

    query += " ORDER BY timestamp DESC"

    cursor.execute(query, params)
    activities = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return activities

def delete_activity_by_id(activity_id: int):
    """Deletes an activity record."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM activities WHERE id = ?", (activity_id,))
    conn.commit()
    conn.close()
