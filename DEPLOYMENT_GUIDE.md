# 🚀 Smart Research Hub - Deployment Guide

## Executive Summary
**Current Status:** ❌ NOT READY FOR PRODUCTION
**Critical Issues:** 3 | **Important Issues:** 4

---

## 🔴 CRITICAL ISSUES (Must Fix)

### 1. **No Real Database - In-Memory Mock Data**

**Problem:**
- All data stored in `src/data/mockStore.ts` as JavaScript objects
- Everything resets when server restarts
- No user data persistence
- Hardcoded test users with mock passwords

**Current Architecture (WRONG):**
```
User Registration → mockStore.ts (in RAM) → App closes → DATA LOST ❌
```

**Solution: Implement PostgreSQL Database**

#### Step 1: Install PostgreSQL Dependencies
```bash
cd backend
npm install pg typeorm reflect-metadata mysql2
npm install --save-dev @types/pg
```

#### Step 2: Create Database Schema
```sql
-- Create Users table
CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student',
  is_email_verified BOOLEAN DEFAULT FALSE,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Passwords table (separate for security)
CREATE TABLE user_passwords (
  user_id VARCHAR(50) PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Student Profiles
CREATE TABLE student_profiles (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) UNIQUE NOT NULL,
  roll_number VARCHAR(50),
  section VARCHAR(50),
  phone VARCHAR(20),
  photo_url TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Project Titles
CREATE TABLE project_titles (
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
  FOREIGN KEY (student_id) REFERENCES users(id)
);

-- Create Submissions
CREATE TABLE submissions (
  id VARCHAR(50) PRIMARY KEY,
  project_title_id VARCHAR(50),
  student_id VARCHAR(50) NOT NULL,
  student_name VARCHAR(255),
  file_url TEXT,
  submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  week_number INT,
  year INT,
  status VARCHAR(50),
  FOREIGN KEY (project_title_id) REFERENCES project_titles(id),
  FOREIGN KEY (student_id) REFERENCES users(id)
);

-- Create Notifications
CREATE TABLE notifications (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  title VARCHAR(255),
  message TEXT,
  type VARCHAR(50),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create Reports
CREATE TABLE reports (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255),
  content TEXT,
  created_by VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Create Email Verification Codes
CREATE TABLE verification_codes (
  email VARCHAR(255) PRIMARY KEY,
  code VARCHAR(10) NOT NULL,
  expires_at BIGINT NOT NULL,
  user_data JSONB
);
```

#### Step 3: Create Database Connection Module
Create `backend/src/config/database.ts`:
```typescript
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'smart_research_hub',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export const query = (text: string, params?: any[]) => pool.query(text, params);
```

#### Step 4: Replace Mock Services with Database Services
Update `backend/src/services/authService.ts`:
```typescript
import { pool } from '../config/database';
import { User, StudentProfile } from '../models/User';
import { signToken } from '../utils/jwt';
import bcrypt from 'bcryptjs';

export const authService = {
  async findUserByEmail(email: string): Promise<User | undefined> {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    return result.rows[0];
  },

  async findUserById(id: string): Promise<User | undefined> {
    const result = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  async verifyPassword(userId: string, password: string): Promise<boolean> {
    const result = await pool.query(
      'SELECT password_hash FROM user_passwords WHERE user_id = $1',
      [userId]
    );
    if (!result.rows[0]) return false;
    return bcrypt.compare(password, result.rows[0].password_hash);
  },

  generateAuthToken(user: User): string {
    return signToken(user);
  },

  async getStudentProfile(userId: string): Promise<StudentProfile | undefined> {
    const result = await pool.query(
      'SELECT * FROM student_profiles WHERE user_id = $1',
      [userId]
    );
    return result.rows[0];
  },

  async createUser(userData: Partial<User> & { password: string }): Promise<User> {
    const { id, email, name, role, password } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await pool.query(
      'INSERT INTO users (id, email, name, role) VALUES ($1, $2, $3, $4)',
      [id, email, name, role || 'student']
    );
    
    await pool.query(
      'INSERT INTO user_passwords (user_id, password_hash) VALUES ($1, $2)',
      [id, hashedPassword]
    );
    
    return this.findUserById(id) as Promise<User>;
  },
};
```

---

### 2. **Missing Environment Configuration**

**Problem:**
- No `.env` file in project
- Credentials hardcoded in `.env.example`
- Secrets exposed in version control
- Will fail in production without configuration

**Solution:**

#### Step 1: Create `.env` file (in project root AND backend root)
**Root `.env`:**
```env
# Frontend
VITE_API_URL=http://localhost:3000
GEMINI_API_KEY=your_actual_gemini_api_key_here

# Backend runs on root server.ts, uses these
```

**`backend/.env`:**
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_research_hub
DB_USER=postgres
DB_PASSWORD=your_strong_password_here

# JWT
JWT_SECRET=use_a_strong_random_secret_min_32_chars_here

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_specific_password
SMTP_FROM_NAME=Smart Research Hub
SMTP_FROM_EMAIL=your_email@gmail.com

# Google OAuth (if using)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key
```

#### Step 2: Add `.gitignore` entries
Add to `.gitignore`:
```
.env
.env.local
.env.*.local
.env.production
dist/
node_modules/
*.log
```

#### Step 3: Update `.env.example` (remove actual secrets)
```env
# Frontend
VITE_API_URL=http://localhost:3000
GEMINI_API_KEY=your_api_key_here

# Backend
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_research_hub
DB_USER=postgres
DB_PASSWORD=your_password_here

JWT_SECRET=your_jwt_secret_here
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password_here
```

#### Step 4: Install dotenv
```bash
npm install dotenv
cd backend && npm install dotenv
```

#### Step 5: Load environment variables in server startup
Update `backend/src/server.ts`:
```typescript
import dotenv from 'dotenv';
import path from 'path';

// Load .env file from backend directory
dotenv.config({ path: path.join(__dirname, '../.env') });

import { createApp } from './app';

const app = createApp();
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[Smart Research Hub Backend] Server listening on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
```

---

### 3. **Exposed Credentials in Source Code**

**Problem:**
- SMTP credentials visible in multiple files
- JWT secret exposed in code
- Google credentials might be committed
- Password hashing not implemented (plain text passwords in mockStore)

**Files with exposed credentials:**
- `backend/src/config/mailConfig.ts`
- `backend/src/config/jwt.ts`
- `server.ts`
- `.env.example`

**Solution:**

#### Remove Hardcoded Credentials
Update `backend/src/config/jwt.ts`:
```typescript
import dotenv from 'dotenv';

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not set');
}
```

Update `backend/src/config/mailConfig.ts`:
```typescript
import dotenv from 'dotenv';

dotenv.config();

export const mailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  from: {
    name: process.env.SMTP_FROM_NAME || 'Smart Research Hub',
    email: process.env.SMTP_FROM_EMAIL,
  },
};

// Validate required fields
if (!mailConfig.auth.user || !mailConfig.auth.pass) {
  throw new Error('SMTP credentials not configured in environment variables');
}
```

#### Implement Password Hashing
```bash
npm install bcryptjs
npm install --save-dev @types/bcryptjs
```

Update `backend/src/utils/passwordUtils.ts` (create new file):
```typescript
import bcrypt from 'bcryptjs';

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};
```

---

## 🟡 IMPORTANT ISSUES

### 4. **Error Stack Traces Exposed**
**File:** `backend/src/middleware/errorMiddleware.ts`

**Current Code:**
```typescript
const response = {
  message: err.message,
  ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {}),
};
```

**Problem:** Stack traces leak server architecture and sensitive paths

**Fix:**
```typescript
import { Request, Response, NextFunction } from 'express';

export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const isDevelopment = process.env.NODE_ENV === 'development';

  const response: any = {
    success: false,
    message: isDevelopment ? err.message : 'Internal Server Error',
  };

  if (isDevelopment) {
    response.stack = err.stack;
    response.details = err;
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json(response);
};
```

### 5. **Missing CORS Configuration**
**Solution:** Update `backend/src/app.ts`:
```typescript
import cors from 'cors';

const app = express();

const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL || 'https://yourdomain.com'
    : 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());
```

### 6. **No Security Headers**
Install and configure:
```bash
npm install helmet
```

Update `backend/src/app.ts`:
```typescript
import helmet from 'helmet';

app.use(helmet());
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    scriptSrc: ["'self'"],
  }
}));
```

### 7. **Missing Input Validation**
**File:** `backend/src/middleware/validationMiddleware.ts`

Ensure all routes validate input:
```typescript
import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validateEmail = body('email')
  .isEmail()
  .normalizeEmail()
  .withMessage('Invalid email address');

export const validatePassword = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters');

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};
```

Install:
```bash
npm install express-validator
```

---

## 📋 DEPLOYMENT CHECKLIST

### Phase 1: Local Testing (Development)
- [ ] Create `.env` file with all variables
- [ ] Set up PostgreSQL locally
- [ ] Run migrations
- [ ] Test: `npm run dev` (root) + `npm run dev` (backend)
- [ ] Verify authentication flow
- [ ] Verify data persists after restart
- [ ] Test email sending
- [ ] Test file uploads

### Phase 2: Production Build
- [ ] Build frontend: `npm run build`
- [ ] Build backend: `cd backend && npm run build`
- [ ] Test production build locally: `npm run start`
- [ ] Verify all env vars are read correctly
- [ ] Check bundle sizes
- [ ] Run linting: `npm run lint`

### Phase 3: Prepare for Deployment
- [ ] Choose hosting platform (Vercel, Railway, Render, AWS)
- [ ] Create production database
- [ ] Generate secure JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- [ ] Create production `.env` on platform's dashboard
- [ ] Set `NODE_ENV=production`

### Phase 4: Database Migration
- [ ] Seed production database with initial admin users
- [ ] Test login flow with admin accounts
- [ ] Verify student registration
- [ ] Test password reset flow
- [ ] Verify email delivery

### Phase 5: Deployment
- [ ] Deploy backend API
- [ ] Update frontend `VITE_API_URL` to production backend
- [ ] Deploy frontend
- [ ] Run smoke tests on deployed app
- [ ] Monitor logs for errors

### Phase 6: Post-Deployment
- [ ] Enable HTTPS everywhere
- [ ] Set up automated backups
- [ ] Configure error monitoring (Sentry)
- [ ] Set up logging (Winston/Bunyan)
- [ ] Create admin dashboard
- [ ] Document deployment process

---

## 🛠️ Implementation Priority

**Week 1:**
1. Set up PostgreSQL + create schema
2. Create `.env` file structure
3. Replace mock services with database queries
4. Add bcryptjs password hashing

**Week 2:**
5. Add security headers (helmet, CORS)
6. Fix error middleware
7. Add input validation
8. Test full flow locally

**Week 3:**
9. Prepare deployment infrastructure
10. Migrate and test on staging
11. Final production deployment

---

## 📚 Recommended Hosting Platforms

| Platform | Cost | Setup | Best For |
|----------|------|-------|----------|
| **Railway** | $5/mo | 5 min | Simple apps, combined frontend + backend |
| **Render** | Free tier | 10 min | Hobby projects, easy PostgreSQL |
| **Vercel** | Free + paid | 3 min (frontend only) | React frontend, serverless backend |
| **AWS** | Pay-as-you-go | 30 min | Production scale, complex needs |
| **DigitalOcean** | $4/mo | 20 min | Full control, VPS |

**Recommendation for your project:** **Railway** or **Render** (free tier for testing)

---

## 🔗 Quick Reference Links

- PostgreSQL Docs: https://www.postgresql.org/docs/
- bcryptjs: https://github.com/dcodeIO/bcrypt.js
- Helmet.js: https://helmetjs.github.io/
- Express Validator: https://express-validator.github.io/docs/

