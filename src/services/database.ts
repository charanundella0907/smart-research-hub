import pg from 'pg';
import type { NotificationItem, ProjectTitle, StudentProfile, StudentSubmissions, User } from '../types';

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'smart_research_hub',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

pool.on('error', (error) => {
  console.error('[Database] Unexpected idle client error:', error.message);
});

export const query = (text: string, values?: unknown[]) => pool.query(text, values);

export async function verifyDatabaseConnection() {
  await query('SELECT 1');
  console.log('[Database] PostgreSQL connection established.');
}

export async function getProjectTitle(studentId: string): Promise<ProjectTitle | undefined> {
  const result = await query(
    `SELECT project_data FROM project_titles WHERE student_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [studentId]
  );
  return result.rows[0]?.project_data as ProjectTitle | undefined;
}

export async function saveProjectTitle(project: ProjectTitle) {
  await query(
    `INSERT INTO project_titles
      (id, student_id, student_name, roll_number, section, title, domain, status, submission_date, project_data)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (id) DO UPDATE SET
       student_name = EXCLUDED.student_name,
       roll_number = EXCLUDED.roll_number,
       section = EXCLUDED.section,
       title = EXCLUDED.title,
       domain = EXCLUDED.domain,
       status = EXCLUDED.status,
       submission_date = EXCLUDED.submission_date,
       project_data = EXCLUDED.project_data,
       updated_at = NOW()`,
    [project.id, project.studentId, project.studentName, project.rollNumber, project.section, project.title,
      project.domain, project.status, project.submittedAt, JSON.stringify(project)]
  );
}

export async function getSubmissions(studentId: string): Promise<StudentSubmissions | undefined> {
  const result = await query(
    `SELECT submission_data FROM submissions WHERE student_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [studentId]
  );
  return result.rows[0]?.submission_data as StudentSubmissions | undefined;
}

export async function saveSubmissions(submissions: StudentSubmissions) {
  await query(
    `INSERT INTO submissions (id, student_id, submission_data, status)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO UPDATE SET
       submission_data = EXCLUDED.submission_data,
       status = EXCLUDED.status`,
    [`submission_${submissions.studentId}`, submissions.studentId, JSON.stringify(submissions), 'in_progress']
  );
}

export async function saveNotification(notification: NotificationItem) {
  await query(
    `INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (id) DO UPDATE SET is_read = EXCLUDED.is_read`,
    [notification.id, notification.userId, notification.title, notification.message,
      notification.type, notification.isRead, notification.createdAt]
  );
}

export async function getStudentProfile(userId: string): Promise<StudentProfile | undefined> {
  const result = await query(
    `SELECT id, user_id, name, email, roll_number, section, phone, photo_url
     FROM student_profiles WHERE user_id = $1`,
    [userId]
  );
  const row = result.rows[0];
  return row ? {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    rollNumber: row.roll_number,
    section: row.section,
    phone: row.phone,
    photoUrl: row.photo_url,
  } : undefined;
}

export async function getUser(userId: string): Promise<User | undefined> {
  const result = await query(
    `SELECT id, email, name, role, is_email_verified, avatar_url, created_at
     FROM users WHERE id = $1`,
    [userId]
  );
  const row = result.rows[0];
  return row ? {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    isEmailVerified: row.is_email_verified,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at.toISOString(),
  } : undefined;
}

export async function updateStudentProfile(userId: string, profile: StudentProfile) {
  await query(
    `UPDATE student_profiles
     SET name = $1, roll_number = $2, section = $3, phone = $4, photo_url = $5, updated_at = NOW()
     WHERE user_id = $6`,
    [profile.name, profile.rollNumber, profile.section, profile.phone, profile.photoUrl, userId]
  );
  await query(
    `UPDATE users SET name = $1, avatar_url = $2, updated_at = NOW() WHERE id = $3`,
    [profile.name, profile.photoUrl, userId]
  );
}
