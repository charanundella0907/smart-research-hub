-- =====================================================
-- SMART RESEARCH HUB - DATABASE SETUP QUERIES
-- =====================================================
-- Run these queries to set up PostgreSQL database
-- Execute as: psql -U postgres -f smart_research_hub.sql
-- =====================================================

-- Step 1: Create Database
-- =====================================================
CREATE DATABASE smart_research_hub;

-- Step 2: Create Application User (non-superuser for security)
-- =====================================================
CREATE USER srh_user WITH PASSWORD 'srh_password_123';

-- Step 3: Grant basic permissions to user
-- =====================================================
GRANT ALL PRIVILEGES ON DATABASE smart_research_hub TO srh_user;

-- Connect to the new database for remaining commands
-- Note: You'll need to run the rest after connecting to smart_research_hub
-- \c smart_research_hub

-- =====================================================
-- RUN REMAINING QUERIES AFTER: \c smart_research_hub
-- =====================================================

-- Step 4: Grant schema permissions
-- =====================================================
GRANT ALL ON SCHEMA public TO srh_user;

-- =====================================================
-- TABLES CREATION
-- =====================================================

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'student')),
  is_email_verified BOOLEAN DEFAULT FALSE,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Passwords Table (separate for security)
CREATE TABLE IF NOT EXISTS user_passwords (
  user_id VARCHAR(50) PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Student Profiles Table
CREATE TABLE IF NOT EXISTS student_profiles (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255),
  email VARCHAR(255),
  roll_number VARCHAR(50),
  section VARCHAR(50),
  phone VARCHAR(20),
  photo_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Compatibility migration for databases created before name/email were added.
ALTER TABLE student_profiles ADD COLUMN IF NOT EXISTS name VARCHAR(255);
ALTER TABLE student_profiles ADD COLUMN IF NOT EXISTS email VARCHAR(255);
UPDATE student_profiles AS profiles
SET name = users.name,
    email = users.email
FROM users
WHERE profiles.user_id = users.id
  AND (profiles.name IS NULL OR profiles.email IS NULL);

-- Project Titles Table
CREATE TABLE IF NOT EXISTS project_titles (
  id VARCHAR(50) PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  student_name VARCHAR(255),
  roll_number VARCHAR(50),
  section VARCHAR(50),
  title VARCHAR(500) NOT NULL,
  domain VARCHAR(100),
  guide_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending',
  submission_date TIMESTAMP,
  project_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Submissions Table
CREATE TABLE IF NOT EXISTS submissions (
  id VARCHAR(50) PRIMARY KEY,
  project_title_id VARCHAR(50),
  student_id VARCHAR(50) NOT NULL,
  student_name VARCHAR(255),
  file_url TEXT,
  submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  week_number INT,
  year INT,
  status VARCHAR(50) DEFAULT 'submitted',
  submission_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_title_id) REFERENCES project_titles(id) ON DELETE SET NULL,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  title VARCHAR(255),
  message TEXT,
  type VARCHAR(50),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  created_by VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Email Verification Codes Table
CREATE TABLE IF NOT EXISTS verification_codes (
  email VARCHAR(255) PRIMARY KEY,
  code VARCHAR(10) NOT NULL,
  expires_at BIGINT NOT NULL,
  user_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Password Reset Codes Table
CREATE TABLE IF NOT EXISTS password_reset_codes (
  email VARCHAR(255) PRIMARY KEY,
  code VARCHAR(10) NOT NULL,
  expires_at BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDEXES (for performance)
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_student_profiles_user_id ON student_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_project_titles_student_id ON project_titles(student_id);
CREATE INDEX IF NOT EXISTS idx_project_titles_status ON project_titles(status);
CREATE INDEX IF NOT EXISTS idx_submissions_student_id ON submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_project_id ON submissions(project_title_id);
CREATE INDEX IF NOT EXISTS idx_submissions_week ON submissions(week_number, year);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at);

-- =====================================================
-- PERMISSIONS
-- =====================================================

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO srh_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO srh_user;

-- =====================================================
-- SEED DATA (Optional - Initial Admin User)
-- =====================================================
-- Uncomment and run these after setting up the application

-- INSERT INTO users (id, email, name, role, is_email_verified, created_at)
-- VALUES (
--   'usr_admin_1',
--   'admin@aids.edu',
--   'Dr. Ramesh Kumar (R&D Coordinator)',
--   'admin',
--   TRUE,
--   NOW()
-- );

-- INSERT INTO user_passwords (user_id, password_hash)
-- VALUES (
--   'usr_admin_1',
--   'hashed_password_here' -- Use bcryptjs to generate this
-- );

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- List all tables
-- \dt

-- Show table structure
-- \d users
-- \d student_profiles
-- \d project_titles

-- Verify permissions
-- \dp users

-- Connect as application user
-- psql -h localhost -U srh_user -d smart_research_hub
