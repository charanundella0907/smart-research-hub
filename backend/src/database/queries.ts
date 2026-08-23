/**
 * QUERY EXECUTION EXAMPLES - Node.js / TypeScript
 * How to use SQL queries in your services
 */

import { pool, query } from '../config/database';
import pg from 'pg';

// ===================================================
// AUTHENTICATION & USER MANAGEMENT
// ===================================================

/**
 * 1. Find User by Email
 * Used in: authService.ts for login
 */
export async function findUserByEmail(email: string) {
  try {
    const result = await query(
      `SELECT id, email, name, role, is_email_verified, avatar_url, created_at 
       FROM users 
       WHERE LOWER(email) = LOWER($1)`,
      [email]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error finding user:', error);
    throw error;
  }
}

/**
 * 2. Find User by ID
 * Used in: authMiddleware.ts to verify token
 */
export async function findUserById(userId: string) {
  try {
    const result = await query(
      `SELECT id, email, name, role, is_email_verified, avatar_url, created_at 
       FROM users 
       WHERE id = $1`,
      [userId]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error finding user by ID:', error);
    throw error;
  }
}

/**
 * 3. Create New User (with transaction)
 * Used in: authController.ts for registration
 */
export async function createUser(
  userId: string,
  email: string,
  name: string,
  hashedPassword: string,
  role: 'admin' | 'student' = 'student'
) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Insert user
    await client.query(
      `INSERT INTO users (id, email, name, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())`,
      [userId, email, name, role]
    );

    // Insert password hash
    await client.query(
      `INSERT INTO user_passwords (user_id, password_hash, updated_at)
       VALUES ($1, $2, NOW())`,
      [userId, hashedPassword]
    );

    await client.query('COMMIT');
    console.log('✓ User created successfully:', email);
    return { id: userId, email, name, role };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating user:', error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * 4. Verify Password
 * Used in: authService.ts for login verification
 */
export async function verifyPassword(userId: string, hashedPassword: string) {
  try {
    const result = await query(
      `SELECT password_hash FROM user_passwords WHERE user_id = $1`,
      [userId]
    );

    if (!result.rows[0]) {
      return false;
    }

    // In real code, use bcryptjs.compare()
    // return bcrypt.compare(password, result.rows[0].password_hash);
    return true;
  } catch (error) {
    console.error('Error verifying password:', error);
    throw error;
  }
}

/**
 * 5. Update User Email Verified Status
 * Used in: email verification flow
 */
export async function verifyUserEmail(userId: string) {
  try {
    const result = await query(
      `UPDATE users
       SET is_email_verified = TRUE, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [userId]
    );
    console.log('✓ Email verified for user:', userId);
    return result.rows[0];
  } catch (error) {
    console.error('Error verifying email:', error);
    throw error;
  }
}

/**
 * 6. Update Password
 * Used in: password reset flow
 */
export async function updatePassword(userId: string, newHashedPassword: string) {
  try {
    const result = await query(
      `UPDATE user_passwords
       SET password_hash = $1, updated_at = NOW()
       WHERE user_id = $2
       RETURNING *`,
      [newHashedPassword, userId]
    );
    console.log('✓ Password updated for user:', userId);
    return true;
  } catch (error) {
    console.error('Error updating password:', error);
    throw error;
  }
}

// ===================================================
// STUDENT PROFILES
// ===================================================

/**
 * 7. Create Student Profile
 * Used in: userController.ts during registration
 */
export async function createStudentProfile(
  profileId: string,
  userId: string,
  rollNumber: string,
  section: string,
  phone?: string,
  photoUrl?: string
) {
  try {
    const result = await query(
      `INSERT INTO student_profiles
       (id, user_id, roll_number, section, phone, photo_url, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING *`,
      [profileId, userId, rollNumber, section, phone, photoUrl]
    );
    console.log('✓ Student profile created:', profileId);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating student profile:', error);
    throw error;
  }
}

/**
 * 8. Get Student Profile by User ID
 * Used in: authService.ts, userController.ts
 */
export async function getStudentProfile(userId: string) {
  try {
    const result = await query(
      `SELECT id, user_id, roll_number, section, phone, photo_url, created_at
       FROM student_profiles
       WHERE user_id = $1`,
      [userId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error getting student profile:', error);
    throw error;
  }
}

/**
 * 9. Update Student Profile
 * Used in: userController.ts
 */
export async function updateStudentProfile(
  userId: string,
  updates: {
    rollNumber?: string;
    section?: string;
    phone?: string;
    photoUrl?: string;
  }
) {
  try {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.rollNumber !== undefined) {
      fields.push(`roll_number = $${paramCount++}`);
      values.push(updates.rollNumber);
    }
    if (updates.section !== undefined) {
      fields.push(`section = $${paramCount++}`);
      values.push(updates.section);
    }
    if (updates.phone !== undefined) {
      fields.push(`phone = $${paramCount++}`);
      values.push(updates.phone);
    }
    if (updates.photoUrl !== undefined) {
      fields.push(`photo_url = $${paramCount++}`);
      values.push(updates.photoUrl);
    }

    fields.push(`updated_at = NOW()`);
    values.push(userId);

    const result = await query(
      `UPDATE student_profiles
       SET ${fields.join(', ')}
       WHERE user_id = $${paramCount}
       RETURNING *`,
      values
    );

    console.log('✓ Student profile updated:', userId);
    return result.rows[0];
  } catch (error) {
    console.error('Error updating student profile:', error);
    throw error;
  }
}

/**
 * 10. Get All Student Profiles (with user details)
 * Used in: admin dashboard
 */
export async function getAllStudentProfiles(limit = 50, offset = 0) {
  try {
    const result = await query(
      `SELECT
        sp.id,
        sp.user_id,
        sp.roll_number,
        sp.section,
        sp.phone,
        sp.photo_url,
        sp.created_at,
        u.email,
        u.name,
        u.is_email_verified
       FROM student_profiles sp
       JOIN users u ON sp.user_id = u.id
       WHERE u.role = 'student'
       ORDER BY sp.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return result.rows;
  } catch (error) {
    console.error('Error getting all student profiles:', error);
    throw error;
  }
}

// ===================================================
// PROJECT TITLES
// ===================================================

/**
 * 11. Create Project Title
 * Used in: reportController.ts
 */
export async function createProjectTitle(
  titleId: string,
  studentId: string,
  studentName: string,
  rollNumber: string,
  section: string,
  title: string,
  domain: string,
  guideName?: string
) {
  try {
    const result = await query(
      `INSERT INTO project_titles
       (id, student_id, student_name, roll_number, section, title, domain, guide_name, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', NOW(), NOW())
       RETURNING *`,
      [titleId, studentId, studentName, rollNumber, section, title, domain, guideName]
    );
    console.log('✓ Project title created:', titleId);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating project title:', error);
    throw error;
  }
}

/**
 * 12. Get Project Title by ID
 * Used in: reportService.ts
 */
export async function getProjectTitleById(projectTitleId: string) {
  try {
    const result = await query(
      `SELECT * FROM project_titles WHERE id = $1`,
      [projectTitleId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error getting project title:', error);
    throw error;
  }
}

/**
 * 13. Get All Project Titles for a Student
 * Used in: student dashboard
 */
export async function getStudentProjectTitles(studentId: string) {
  try {
    const result = await query(
      `SELECT * FROM project_titles
       WHERE student_id = $1
       ORDER BY created_at DESC`,
      [studentId]
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting student project titles:', error);
    throw error;
  }
}

/**
 * 14. Get All Project Titles (Admin View - Paginated)
 * Used in: admin dashboard
 */
export async function getAllProjectTitles(limit = 50, offset = 0) {
  try {
    const result = await query(
      `SELECT * FROM project_titles
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting all project titles:', error);
    throw error;
  }
}

/**
 * 15. Update Project Title Status
 * Used in: admin approval flow
 */
export async function updateProjectTitleStatus(
  projectTitleId: string,
  newStatus: 'pending' | 'approved' | 'rejected'
) {
  try {
    const result = await query(
      `UPDATE project_titles
       SET status = $1, submission_date = NOW(), updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [newStatus, projectTitleId]
    );
    console.log('✓ Project title status updated:', newStatus);
    return result.rows[0];
  } catch (error) {
    console.error('Error updating project title status:', error);
    throw error;
  }
}

/**
 * 16. Get Pending Project Titles
 * Used in: admin approval queue
 */
export async function getPendingProjectTitles() {
  try {
    const result = await query(
      `SELECT * FROM project_titles
       WHERE status = 'pending'
       ORDER BY created_at ASC`
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting pending project titles:', error);
    throw error;
  }
}

// ===================================================
// SUBMISSIONS
// ===================================================

/**
 * 17. Create Submission
 * Used in: reportController.ts
 */
export async function createSubmission(
  submissionId: string,
  projectTitleId: string,
  studentId: string,
  studentName: string,
  fileUrl: string,
  weekNumber: number,
  year: number,
  status = 'submitted'
) {
  try {
    const result = await query(
      `INSERT INTO submissions
       (id, project_title_id, student_id, student_name, file_url, week_number, year, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING *`,
      [submissionId, projectTitleId, studentId, studentName, fileUrl, weekNumber, year, status]
    );
    console.log('✓ Submission created:', submissionId);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating submission:', error);
    throw error;
  }
}

/**
 * 18. Get Submissions by Project
 * Used in: reportService.ts
 */
export async function getSubmissionsByProject(projectTitleId: string) {
  try {
    const result = await query(
      `SELECT * FROM submissions
       WHERE project_title_id = $1
       ORDER BY created_at DESC`,
      [projectTitleId]
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting submissions by project:', error);
    throw error;
  }
}

/**
 * 19. Get Submissions by Student
 * Used in: student dashboard
 */
export async function getSubmissionsByStudent(studentId: string) {
  try {
    const result = await query(
      `SELECT * FROM submissions
       WHERE student_id = $1
       ORDER BY week_number DESC, year DESC`,
      [studentId]
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting submissions by student:', error);
    throw error;
  }
}

/**
 * 20. Get Weekly Submissions
 * Used in: admin weekly review
 */
export async function getWeeklySubmissions(weekNumber: number, year: number) {
  try {
    const result = await query(
      `SELECT * FROM submissions
       WHERE week_number = $1 AND year = $2
       ORDER BY student_id ASC`,
      [weekNumber, year]
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting weekly submissions:', error);
    throw error;
  }
}

/**
 * 21. Get Latest Submission for Project
 * Used in: getting most recent submission
 */
export async function getLatestSubmission(projectTitleId: string) {
  try {
    const result = await query(
      `SELECT * FROM submissions
       WHERE project_title_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [projectTitleId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error getting latest submission:', error);
    throw error;
  }
}

// ===================================================
// NOTIFICATIONS
// ===================================================

/**
 * 22. Create Notification
 * Used in: notificationController.ts
 */
export async function createNotification(
  notificationId: string,
  userId: string,
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error'
) {
  try {
    const result = await query(
      `INSERT INTO notifications
       (id, user_id, title, message, type, is_read, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, NOW())
       RETURNING *`,
      [notificationId, userId, title, message, type]
    );
    console.log('✓ Notification created:', notificationId);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

/**
 * 23. Get User Notifications (Paginated)
 * Used in: notification page
 */
export async function getUserNotifications(userId: string, limit = 20, offset = 0) {
  try {
    const result = await query(
      `SELECT * FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting user notifications:', error);
    throw error;
  }
}

/**
 * 24. Get Unread Notification Count
 * Used in: notification badge
 */
export async function getUnreadNotificationCount(userId: string) {
  try {
    const result = await query(
      `SELECT COUNT(*) as unread_count
       FROM notifications
       WHERE user_id = $1 AND is_read = FALSE`,
      [userId]
    );
    return parseInt(result.rows[0]?.unread_count || '0');
  } catch (error) {
    console.error('Error getting unread count:', error);
    throw error;
  }
}

/**
 * 25. Mark Notification as Read
 * Used in: notification click
 */
export async function markNotificationAsRead(notificationId: string) {
  try {
    const result = await query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1
       RETURNING *`,
      [notificationId]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

/**
 * 26. Mark All Notifications as Read
 * Used in: mark all read button
 */
export async function markAllNotificationsAsRead(userId: string) {
  try {
    await query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE user_id = $1`,
      [userId]
    );
    console.log('✓ All notifications marked as read');
    return true;
  } catch (error) {
    console.error('Error marking all as read:', error);
    throw error;
  }
}

/**
 * 27. Delete Notification
 * Used in: delete notification
 */
export async function deleteNotification(notificationId: string) {
  try {
    await query(
      `DELETE FROM notifications WHERE id = $1`,
      [notificationId]
    );
    console.log('✓ Notification deleted:', notificationId);
    return true;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
}

// ===================================================
// EMAIL VERIFICATION & PASSWORD RESET
// ===================================================

/**
 * 28. Store Verification Code
 * Used in: email verification flow
 */
export async function storeVerificationCode(
  email: string,
  code: string,
  expiresAt: number,
  userData: any
) {
  try {
    await query(
      `INSERT INTO verification_codes
       (email, code, expires_at, user_data, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (email) DO UPDATE SET
         code = $2,
         expires_at = $3,
         user_data = $4`,
      [email, code, expiresAt, JSON.stringify(userData)]
    );
    console.log('✓ Verification code stored:', email);
    return true;
  } catch (error) {
    console.error('Error storing verification code:', error);
    throw error;
  }
}

/**
 * 29. Get Verification Code
 * Used in: verifying email
 */
export async function getVerificationCode(email: string) {
  try {
    const result = await query(
      `SELECT code, expires_at, user_data
       FROM verification_codes
       WHERE email = $1`,
      [email]
    );

    if (result.rows[0]) {
      return {
        code: result.rows[0].code,
        expiresAt: result.rows[0].expires_at,
        userData: JSON.parse(result.rows[0].user_data),
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting verification code:', error);
    throw error;
  }
}

/**
 * 30. Delete Verification Code
 * Used in: after verification
 */
export async function deleteVerificationCode(email: string) {
  try {
    await query(
      `DELETE FROM verification_codes WHERE email = $1`,
      [email]
    );
    console.log('✓ Verification code deleted:', email);
    return true;
  } catch (error) {
    console.error('Error deleting verification code:', error);
    throw error;
  }
}

/**
 * 31. Store Password Reset Code
 * Used in: forgot password flow
 */
export async function storePasswordResetCode(email: string, code: string, expiresAt: number) {
  try {
    await query(
      `INSERT INTO password_reset_codes
       (email, code, expires_at, created_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (email) DO UPDATE SET
         code = $2,
         expires_at = $3`,
      [email, code, expiresAt]
    );
    console.log('✓ Password reset code stored:', email);
    return true;
  } catch (error) {
    console.error('Error storing password reset code:', error);
    throw error;
  }
}

/**
 * 32. Get Password Reset Code
 * Used in: verifying reset code
 */
export async function getPasswordResetCode(email: string) {
  try {
    const result = await query(
      `SELECT code, expires_at
       FROM password_reset_codes
       WHERE email = $1`,
      [email]
    );

    if (result.rows[0]) {
      return {
        code: result.rows[0].code,
        expiresAt: result.rows[0].expires_at,
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting password reset code:', error);
    throw error;
  }
}

// ===================================================
// STATISTICS & ANALYTICS
// ===================================================

/**
 * 33. Get Total Students Count
 * Used in: admin dashboard
 */
export async function getTotalStudentsCount() {
  try {
    const result = await query(
      `SELECT COUNT(*) as total FROM users WHERE role = 'student'`
    );
    return parseInt(result.rows[0]?.total || '0');
  } catch (error) {
    console.error('Error getting total students:', error);
    throw error;
  }
}

/**
 * 34. Get Project Submission Statistics
 * Used in: admin analytics
 */
export async function getProjectStatistics() {
  try {
    const result = await query(
      `SELECT
        domain,
        COUNT(id) as total_projects,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected
       FROM project_titles
       GROUP BY domain
       ORDER BY total_projects DESC`
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting project statistics:', error);
    throw error;
  }
}

/**
 * 35. Get Weekly Submission Statistics
 * Used in: admin analytics
 */
export async function getWeeklySubmissionStats() {
  try {
    const result = await query(
      `SELECT
        week_number,
        year,
        COUNT(*) as submission_count,
        COUNT(DISTINCT student_id) as unique_students
       FROM submissions
       GROUP BY week_number, year
       ORDER BY year DESC, week_number DESC
       LIMIT 10`
    );
    return result.rows;
  } catch (error) {
    console.error('Error getting weekly stats:', error);
    throw error;
  }
}

export default {
  findUserByEmail,
  findUserById,
  createUser,
  verifyPassword,
  verifyUserEmail,
  updatePassword,
  createStudentProfile,
  getStudentProfile,
  updateStudentProfile,
  getAllStudentProfiles,
  createProjectTitle,
  getProjectTitleById,
  getStudentProjectTitles,
  getAllProjectTitles,
  updateProjectTitleStatus,
  getPendingProjectTitles,
  createSubmission,
  getSubmissionsByProject,
  getSubmissionsByStudent,
  getWeeklySubmissions,
  getLatestSubmission,
  createNotification,
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  storeVerificationCode,
  getVerificationCode,
  deleteVerificationCode,
  storePasswordResetCode,
  getPasswordResetCode,
  getTotalStudentsCount,
  getProjectStatistics,
  getWeeklySubmissionStats,
};
