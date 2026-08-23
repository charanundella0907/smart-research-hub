# 🚀 How to Run SQL Queries

## Quick Start - 3 Steps

### Step 1: Create Database & Tables
```powershell
# Connect to PostgreSQL as admin
$env:PGPASSWORD = "postgres123"
psql -U postgres

# Inside psql, run:
\i C:\path\to\setup-database.sql

# Then verify
\dt
\du
```

### Step 2: Install Node Dependencies
```powershell
cd backend
npm install pg @types/pg
```

### Step 3: Use in Your Code
```typescript
import * as db from './database/queries';

// Example: Create a user
const user = await db.createUser(
  'usr_student_1',
  'student@aids.edu',
  'John Doe',
  'hashed_password_here'
);

// Example: Get user
const foundUser = await db.findUserByEmail('student@aids.edu');
console.log(foundUser);
```

---

## File Descriptions

| File | Purpose | When to Use |
|------|---------|-----------|
| **setup-database.sql** | Create database, user, tables, indexes | Initial setup (run once) |
| **sql-queries-reference.sql** | Reference of all 43 queries | Learning, documentation |
| **queries.ts** | TypeScript functions for all queries | Import in services |
| **database.ts** | Connection pool configuration | Backend startup |

---

## Detailed Setup Instructions

### Step 1A: Run Setup Script via PowerShell
```powershell
# Set PostgreSQL password
$env:PGPASSWORD = "postgres123"

# Run the setup file
psql -h localhost -U postgres -f "C:\Users\chara\Downloads\smart-research-hub (2)\backend\setup-database.sql"
```

### Step 1B: Run Setup Script via psql
```powershell
# Connect as postgres user
$env:PGPASSWORD = "postgres123"
psql -h localhost -U postgres

# Inside psql terminal:
-- First, create database and user (as postgres)
CREATE DATABASE smart_research_hub;
CREATE USER srh_user WITH PASSWORD 'srh_password_123';
GRANT ALL PRIVILEGES ON DATABASE smart_research_hub TO srh_user;

-- Now connect to the database
\c smart_research_hub

-- Run the schema SQL
\i 'backend/setup-database.sql'

-- Verify
\dt
\du

-- Exit
\q
```

### Step 1C: Run Setup Script Step by Step

If the above doesn't work, run each part separately:

```powershell
# Part 1: Create database
$env:PGPASSWORD = "postgres123"
psql -U postgres -c "CREATE DATABASE smart_research_hub;"

# Part 2: Create user
psql -U postgres -c "CREATE USER srh_user WITH PASSWORD 'srh_password_123';"

# Part 3: Grant permissions
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE smart_research_hub TO srh_user;"

# Part 4: Connect and create tables
$env:PGPASSWORD = "srh_password_123"
psql -h localhost -U srh_user -d smart_research_hub -f "backend/setup-database.sql"
```

---

## Test Connection

### Test 1: Via psql
```powershell
$env:PGPASSWORD = "srh_password_123"
psql -h localhost -U srh_user -d smart_research_hub -c "SELECT NOW();"
```

Expected output:
```
              now              
-------------------------------
 2026-08-16 10:30:45.123456+00
(1 row)
```

### Test 2: Via Node.js

Create `backend/test-connection.js`:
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

async function test() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✓ Connection successful!');
    console.log('Server time:', result.rows[0]);
    process.exit(0);
  } catch (error) {
    console.error('✗ Connection failed:', error.message);
    process.exit(1);
  }
}

test();
```

Run it:
```powershell
cd backend
npm install dotenv pg
node test-connection.js
```

---

## Example: Using Queries in Services

### Update authService.ts
```typescript
import * as db from '../database/queries';
import { User } from '../models/User';

export const authService = {
  async findUserByEmail(email: string): Promise<User | undefined> {
    try {
      return await db.findUserByEmail(email);
    } catch (error) {
      console.error('Auth service error:', error);
      throw error;
    }
  },

  async findUserById(id: string): Promise<User | undefined> {
    try {
      return await db.findUserById(id);
    } catch (error) {
      console.error('Auth service error:', error);
      throw error;
    }
  },

  async verifyPassword(userId: string, password: string): Promise<boolean> {
    try {
      // Get hash from DB
      const hashedPassword = await db.verifyPassword(userId, password);
      // In real code: return bcrypt.compare(password, hashedPassword);
      return hashedPassword;
    } catch (error) {
      console.error('Auth service error:', error);
      throw error;
    }
  },

  async createUser(
    userId: string,
    email: string,
    name: string,
    password: string
  ) {
    try {
      // Hash password with bcryptjs
      // const bcrypt = require('bcryptjs');
      // const hashedPassword = await bcrypt.hash(password, 10);
      
      const hashedPassword = 'hashed_password'; // Temp for testing
      
      return await db.createUser(userId, email, name, hashedPassword);
    } catch (error) {
      console.error('Auth service error:', error);
      throw error;
    }
  },
};
```

### Update reportService.ts
```typescript
import * as db from '../database/queries';

export const reportService = {
  async createProjectTitle(data: any) {
    try {
      return await db.createProjectTitle(
        data.id,
        data.studentId,
        data.studentName,
        data.rollNumber,
        data.section,
        data.title,
        data.domain,
        data.guideName
      );
    } catch (error) {
      console.error('Report service error:', error);
      throw error;
    }
  },

  async getProjectTitles(studentId: string) {
    try {
      return await db.getStudentProjectTitles(studentId);
    } catch (error) {
      console.error('Report service error:', error);
      throw error;
    }
  },

  async getSubmissions(projectTitleId: string) {
    try {
      return await db.getSubmissionsByProject(projectTitleId);
    } catch (error) {
      console.error('Report service error:', error);
      throw error;
    }
  },

  async createSubmission(data: any) {
    try {
      return await db.createSubmission(
        data.id,
        data.projectTitleId,
        data.studentId,
        data.studentName,
        data.fileUrl,
        data.weekNumber,
        data.year
      );
    } catch (error) {
      console.error('Report service error:', error);
      throw error;
    }
  },
};
```

### Update notificationService.ts
```typescript
import * as db from '../database/queries';

export const notificationService = {
  async createNotification(
    notificationId: string,
    userId: string,
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error'
  ) {
    try {
      return await db.createNotification(notificationId, userId, title, message, type);
    } catch (error) {
      console.error('Notification service error:', error);
      throw error;
    }
  },

  async getNotifications(userId: string, limit = 20, offset = 0) {
    try {
      return await db.getUserNotifications(userId, limit, offset);
    } catch (error) {
      console.error('Notification service error:', error);
      throw error;
    }
  },

  async getUnreadCount(userId: string) {
    try {
      return await db.getUnreadNotificationCount(userId);
    } catch (error) {
      console.error('Notification service error:', error);
      throw error;
    }
  },

  async markAsRead(notificationId: string) {
    try {
      return await db.markNotificationAsRead(notificationId);
    } catch (error) {
      console.error('Notification service error:', error);
      throw error;
    }
  },

  async markAllAsRead(userId: string) {
    try {
      return await db.markAllNotificationsAsRead(userId);
    } catch (error) {
      console.error('Notification service error:', error);
      throw error;
    }
  },
};
```

---

## Migration from Mock Data

### Step 1: Keep Mock Data as Seed
Keep `src/data/mockStore.ts` but only use it for initial seed data:

```typescript
// Only run this ONCE during setup
export async function seedDatabase() {
  const db = require('../database/queries');
  
  const initialUsers = [
    {
      id: 'usr_admin_1',
      email: 'admin@aids.edu',
      name: 'Dr. Ramesh Kumar',
      role: 'admin',
      password: 'admin123_hashed'
    },
    {
      id: 'usr_student_1',
      email: 'student@aids.edu',
      name: 'Ananya Sharma',
      role: 'student',
      password: 'student123_hashed'
    }
  ];

  for (const user of initialUsers) {
    try {
      await db.createUser(
        user.id,
        user.email,
        user.name,
        user.password,
        user.role
      );
      console.log('✓ Seeded user:', user.email);
    } catch (error) {
      if (error.code === '23505') {
        // User already exists
        console.log('⚠ User already exists:', user.email);
      } else {
        throw error;
      }
    }
  }
}
```

Call this on app startup (only once):
```typescript
import { seedDatabase } from './data/mockStore';

async function startServer() {
  // ... other setup

  if (process.env.SEED_DB === 'true') {
    await seedDatabase();
  }

  // ... start express
}
```

### Step 2: Replace All Imports
Change from:
```typescript
import { usersStore, passwordStore } from '../data/mockStore';
```

To:
```typescript
import * as db from '../database/queries';
```

### Step 3: Update All Service Methods
Replace mock lookups with database queries (see examples above)

---

## Common Errors & Solutions

### Error: "FATAL: role 'srh_user' does not exist"
**Solution:**
```powershell
$env:PGPASSWORD = "postgres123"
psql -U postgres -c "CREATE USER srh_user WITH PASSWORD 'srh_password_123';"
```

### Error: "FATAL: database 'smart_research_hub' does not exist"
**Solution:**
```powershell
$env:PGPASSWORD = "postgres123"
psql -U postgres -c "CREATE DATABASE smart_research_hub;"
```

### Error: "connect ECONNREFUSED 127.0.0.1:5432"
**Solution:** PostgreSQL not running
```powershell
# Windows
Get-Service postgresql-x64-15
Start-Service postgresql-x64-15

# Or restart
Restart-Service postgresql-x64-15
```

### Error: "permission denied for schema public"
**Solution:**
```powershell
$env:PGPASSWORD = "postgres123"
psql -h localhost -U postgres -d smart_research_hub -c "GRANT ALL ON SCHEMA public TO srh_user;"
```

### Error: "pg module not found"
**Solution:**
```powershell
cd backend
npm install pg @types/pg
```

---

## Verification Checklist

After setup, verify everything works:

```powershell
# 1. Check PostgreSQL is running
Get-Service postgresql-x64-15

# 2. Check database exists
$env:PGPASSWORD = "postgres123"
psql -U postgres -l | grep smart_research_hub

# 3. Check tables exist
$env:PGPASSWORD = "srh_password_123"
psql -h localhost -U srh_user -d smart_research_hub -c "\dt"

# 4. Check sample query
psql -h localhost -U srh_user -d smart_research_hub -c "SELECT COUNT(*) FROM users;"

# 5. Test Node.js connection
cd backend
npm install pg dotenv
node test-connection.js
```

---

## Next Steps

1. ✅ Run `setup-database.sql` to create tables
2. ✅ Create `.env` file with DB credentials
3. ✅ Install `pg` package: `npm install pg`
4. ✅ Copy `queries.ts` to backend
5. ✅ Update `database.ts` with new code
6. ✅ Update services to use `queries.ts`
7. ✅ Test with `npm run dev`
8. ✅ Verify data persists after server restart

