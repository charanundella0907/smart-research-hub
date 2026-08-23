# 🗄️ PostgreSQL Database Connection Guide

## 1. LOCAL DEVELOPMENT SETUP

### Option A: Install PostgreSQL Locally (Recommended)

#### Windows Installation
1. Download from: https://www.postgresql.org/download/windows/
2. Run installer (v14 or higher recommended)
3. Set password for `postgres` user: **`postgres123`** (example, change for production)
4. Port: **5432** (default)
5. Keep all components checked during installation

#### Verify Installation
```powershell
# Check if PostgreSQL is running
Get-Service postgresql*

# Connect to default postgres database
psql -U postgres
```

#### Create Database & User
```sql
-- Connect as postgres superuser
-- psql -U postgres

-- Create database
CREATE DATABASE smart_research_hub;

-- Create application user (for security, don't use postgres user)
CREATE USER srh_user WITH PASSWORD 'srh_password_123';

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE smart_research_hub TO srh_user;

-- Connect to the database
\c smart_research_hub

-- Grant schema permissions
GRANT ALL ON SCHEMA public TO srh_user;

-- Exit
\q
```

---

### Option B: Docker (Alternative)

If you have Docker installed, use this instead of manual installation:

```powershell
# Pull PostgreSQL image
docker pull postgres:15

# Create container with database
docker run -d `
  --name smart-research-hub-db `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=postgres123 `
  -e POSTGRES_DB=smart_research_hub `
  -p 5432:5432 `
  postgres:15

# Check if running
docker ps

# To stop later
docker stop smart-research-hub-db

# To start again
docker start smart-research-hub-db
```

---

## 2. CONNECTION DETAILS

### Development Environment
```
Host:     localhost
Port:     5432
Database: smart_research_hub
User:     srh_user
Password: srh_password_123
```

### Connection String Formats

#### PostgreSQL URI (for Node.js)
```
postgresql://srh_user:srh_password_123@localhost:5432/smart_research_hub
```

#### Connection Object (pg library)
```javascript
{
  host: 'localhost',
  port: 5432,
  database: 'smart_research_hub',
  user: 'srh_user',
  password: 'srh_password_123',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
}
```

---

## 3. CREATE `.env` FILES

### Backend `.env` File
**File:** `backend/.env`

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# PostgreSQL Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_research_hub
DB_USER=srh_user
DB_PASSWORD=srh_password_123

# JWT Secret (generate new one for production)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars

# Email Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_specific_password
SMTP_FROM_NAME=Smart Research Hub
SMTP_FROM_EMAIL=your_email@gmail.com

# Gemini AI API
GEMINI_API_KEY=your_gemini_api_key_here

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### Root `.env` File
**File:** `.env` (in project root)

```env
# Frontend
VITE_API_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 4. INSTALL DATABASE DRIVER

```powershell
cd backend
npm install pg
npm install --save-dev @types/pg
```

---

## 5. UPDATED DATABASE CONNECTION MODULE

Replace `backend/src/config/database.ts`:

```typescript
import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

const { Pool, Client } = pg;

// Connection pool for queries
export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'smart_research_hub',
  user: process.env.DB_USER || 'srh_user',
  password: process.env.DB_PASSWORD || 'srh_password_123',
  max: 20, // Maximum number of connections in pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Handle pool errors
pool.on('error', (err: Error) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

pool.on('connect', () => {
  console.log('✓ Database connection established');
});

// Test connection on startup
export async function testConnection(): Promise<boolean> {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log('✓ Database connection test successful:', result.rows[0]);
    return true;
  } catch (err) {
    console.error('✗ Database connection failed:', err);
    return false;
  }
}

// Helper function for running queries
export async function query(
  text: string,
  params?: any[]
): Promise<pg.QueryResult> {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log(`Query executed in ${duration}ms`);
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Get a client from pool for transactions
export async function getClient(): Promise<pg.PoolClient> {
  return pool.connect();
}

// Graceful shutdown
export async function closePool(): Promise<void> {
  await pool.end();
  console.log('Database pool closed');
}

export default pool;
```

---

## 6. TEST CONNECTION

### PowerShell Test Script
Create `test-db-connection.ps1`:

```powershell
# Test PostgreSQL connection
Write-Host "Testing PostgreSQL Connection..." -ForegroundColor Cyan

$DBHost = "localhost"
$DBPort = 5432
$DBName = "smart_research_hub"
$DBUser = "srh_user"
$DBPass = "srh_password_123"

# Using psql
$env:PGPASSWORD = $DBPass
psql -h $DBHost -p $DBPort -U $DBUser -d $DBName -c "SELECT NOW();"

if ($LASTEXITCODE -eq 0) {
  Write-Host "✓ Connection successful!" -ForegroundColor Green
} else {
  Write-Host "✗ Connection failed!" -ForegroundColor Red
}

# Clear password from environment
$env:PGPASSWORD = ""
```

Run it:
```powershell
powershell -ExecutionPolicy Bypass -File test-db-connection.ps1
```

### Node.js Test Script
Create `test-db-connection.js` in backend:

```javascript
const pg = require('pg');
require('dotenv').config();

const pool = new pg.Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'smart_research_hub',
  user: process.env.DB_USER || 'srh_user',
  password: process.env.DB_PASSWORD || 'srh_password_123',
});

async function testConnection() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✓ Database connection successful!');
    console.log('Server time:', result.rows[0]);
    process.exit(0);
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
```

Run it:
```powershell
cd backend
node test-db-connection.js
```

---

## 7. CREATE DATABASE SCHEMA

Create `backend/src/database/schema.sql`:

```sql
-- ============================================
-- SMART RESEARCH HUB DATABASE SCHEMA
-- ============================================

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

-- User Passwords (separate for security)
CREATE TABLE IF NOT EXISTS user_passwords (
  user_id VARCHAR(50) PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Student Profiles
CREATE TABLE IF NOT EXISTS student_profiles (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) UNIQUE NOT NULL,
  roll_number VARCHAR(50),
  section VARCHAR(50),
  phone VARCHAR(20),
  photo_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Project Titles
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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Submissions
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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_title_id) REFERENCES project_titles(id) ON DELETE SET NULL,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications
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

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  created_by VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Email Verification Codes
CREATE TABLE IF NOT EXISTS verification_codes (
  email VARCHAR(255) PRIMARY KEY,
  code VARCHAR(10) NOT NULL,
  expires_at BIGINT NOT NULL,
  user_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Password Reset Codes
CREATE TABLE IF NOT EXISTS password_reset_codes (
  email VARCHAR(255) PRIMARY KEY,
  code VARCHAR(10) NOT NULL,
  expires_at BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_student_profiles_user_id ON student_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_project_titles_student_id ON project_titles(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student_id ON submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_project_id ON submissions(project_title_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

-- Grant permissions to application user
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO srh_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO srh_user;
```

### Run Schema Script

```powershell
# Via psql
$env:PGPASSWORD = "srh_password_123"
psql -h localhost -U srh_user -d smart_research_hub -f backend/src/database/schema.sql
```

---

## 8. PRODUCTION CONNECTION DETAILS

### Railway.app (Recommended)

After deploying to Railway, your connection string looks like:
```
postgresql://user:password@containers-us-west-xyz.railway.app:5432/railway
```

Environment variables:
```env
DB_HOST=containers-us-west-xyz.railway.app
DB_PORT=5432
DB_NAME=railway
DB_USER=postgres
DB_PASSWORD=your_railway_password
```

### Render.com

Connection string format:
```
postgresql://user:password@dpg-xyz.render.com:5432/dbname
```

### AWS RDS

Connection string:
```
postgresql://username:password@your-instance.xxxxxx.us-east-1.rds.amazonaws.com:5432/smart_research_hub
```

### DigitalOcean Managed Database

Connection string:
```
postgresql://doadmin:password@db-postgresql-nyc1-xyz.a.db.ondigitalocean.com:25060/smart_research_hub?sslmode=require
```

---

## 9. QUICK START CHECKLIST

- [ ] Install PostgreSQL or Docker
- [ ] Create database: `smart_research_hub`
- [ ] Create user: `srh_user` with password
- [ ] Create `.env` in backend folder
- [ ] Run: `npm install pg @types/pg`
- [ ] Copy schema.sql and run it
- [ ] Test connection: `node test-db-connection.js`
- [ ] Update `backend/src/config/database.ts` with new connection code
- [ ] Start server: `npm run dev`

---

## 10. TROUBLESHOOTING

### Error: "connect ECONNREFUSED"
**Cause:** PostgreSQL not running
**Fix:**
```powershell
# Windows
Start-Service postgresql-x64-15

# Or restart if already running
Restart-Service postgresql-x64-15
```

### Error: "role 'srh_user' does not exist"
**Cause:** User not created
**Fix:**
```sql
CREATE USER srh_user WITH PASSWORD 'srh_password_123';
GRANT ALL PRIVILEGES ON DATABASE smart_research_hub TO srh_user;
```

### Error: "no pg_hba.conf entry for host"
**Cause:** PostgreSQL authentication issue
**Fix:** Check `C:\Program Files\PostgreSQL\15\data\pg_hba.conf`
Ensure line for localhost exists:
```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

### Error: "database does not exist"
**Cause:** Database not created
**Fix:**
```sql
CREATE DATABASE smart_research_hub;
GRANT ALL PRIVILEGES ON DATABASE smart_research_hub TO srh_user;
```

---

## 📞 Connection Summary

| Environment | Host | Port | Database | User | Password |
|---|---|---|---|---|---|
| **Local Dev** | localhost | 5432 | smart_research_hub | srh_user | srh_password_123 |
| **Docker** | localhost | 5432 | smart_research_hub | postgres | postgres123 |
| **Railway** | containers-us-west-xyz.railway.app | 5432 | railway | postgres | [auto-generated] |
| **Production** | [Your host] | 5432 | smart_research_hub | [Your user] | [Strong password] |

