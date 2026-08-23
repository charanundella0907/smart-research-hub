-- =====================================================
-- SQL QUERY EXAMPLES FOR SMART RESEARCH HUB
-- =====================================================
-- Use these queries in your Node.js services
-- =====================================================

-- =====================================================
-- AUTHENTICATION & USER MANAGEMENT
-- =====================================================

-- 1. Create New User
-- Used in: authController.ts - registration
SELECT 
  'INSERT INTO users (id, email, name, role, created_at, updated_at) 
   VALUES ($1, $2, $3, $4, NOW(), NOW())' AS query_description,
  'Parameters: (userId, email, name, role)' AS params;

-- 2. Find User by Email
-- Used in: authService.ts - login verification
SELECT 
  'SELECT id, email, name, role, is_email_verified, avatar_url, created_at 
   FROM users 
   WHERE LOWER(email) = LOWER($1)' AS query_description,
  'Parameters: (email)' AS params;

-- 3. Find User by ID
-- Used in: authMiddleware.ts - verify token
SELECT 
  'SELECT id, email, name, role, is_email_verified, avatar_url, created_at 
   FROM users 
   WHERE id = $1' AS query_description,
  'Parameters: (userId)' AS params;

-- 4. Store Password Hash
-- Used in: authController.ts - registration
SELECT 
  'INSERT INTO user_passwords (user_id, password_hash, updated_at) 
   VALUES ($1, $2, NOW())' AS query_description,
  'Parameters: (userId, hashedPassword)' AS params;

-- 5. Get Password Hash
-- Used in: authService.ts - password verification
SELECT 
  'SELECT password_hash FROM user_passwords WHERE user_id = $1' AS query_description,
  'Parameters: (userId)' AS params;

-- 6. Update Password
-- Used in: forgot password flow
SELECT 
  'UPDATE user_passwords 
   SET password_hash = $1, updated_at = NOW() 
   WHERE user_id = $2' AS query_description,
  'Parameters: (newHashedPassword, userId)' AS params;

-- 7. Verify Email
-- Used in: email verification flow
SELECT 
  'UPDATE users 
   SET is_email_verified = TRUE, updated_at = NOW() 
   WHERE id = $1' AS query_description,
  'Parameters: (userId)' AS params;

-- =====================================================
-- STUDENT PROFILES
-- =====================================================

-- 8. Create Student Profile
-- Used in: userController.ts
SELECT 
  'INSERT INTO student_profiles 
   (id, user_id, roll_number, section, phone, photo_url, created_at, updated_at) 
   VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())' AS query_description,
  'Parameters: (profileId, userId, rollNumber, section, phone, photoUrl)' AS params;

-- 9. Get Student Profile
-- Used in: authService.ts
SELECT 
  'SELECT id, user_id, roll_number, section, phone, photo_url, created_at 
   FROM student_profiles 
   WHERE user_id = $1' AS query_description,
  'Parameters: (userId)' AS params;

-- 10. Update Student Profile
-- Used in: userController.ts
SELECT 
  'UPDATE student_profiles 
   SET roll_number = $1, section = $2, phone = $3, photo_url = $4, updated_at = NOW() 
   WHERE user_id = $5' AS query_description,
  'Parameters: (rollNumber, section, phone, photoUrl, userId)' AS params;

-- 11. Get All Student Profiles (for admin)
-- Used in: userController.ts - admin dashboard
SELECT 
  'SELECT sp.*, u.email, u.name, u.created_at 
   FROM student_profiles sp 
   JOIN users u ON sp.user_id = u.id 
   WHERE u.role = ''student'' 
   ORDER BY sp.created_at DESC' AS query_description,
  'Parameters: none' AS params;

-- =====================================================
-- PROJECT TITLES
-- =====================================================

-- 12. Create Project Title
-- Used in: reportController.ts
SELECT 
  'INSERT INTO project_titles 
   (id, student_id, student_name, roll_number, section, title, domain, guide_name, status, created_at, updated_at) 
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())' AS query_description,
  'Parameters: (titleId, studentId, studentName, rollNumber, section, title, domain, guideName, status)' AS params;

-- 13. Get Project Title by ID
-- Used in: reportService.ts
SELECT 
  'SELECT * FROM project_titles WHERE id = $1' AS query_description,
  'Parameters: (projectTitleId)' AS params;

-- 14. Get All Project Titles for Student
-- Used in: reportController.ts
SELECT 
  'SELECT * FROM project_titles 
   WHERE student_id = $1 
   ORDER BY created_at DESC' AS query_description,
  'Parameters: (studentId)' AS params;

-- 15. Get All Project Titles (admin view)
-- Used in: reportController.ts - admin dashboard
SELECT 
  'SELECT * FROM project_titles 
   ORDER BY created_at DESC 
   LIMIT $1 OFFSET $2' AS query_description,
  'Parameters: (limit, offset)' AS params;

-- 16. Update Project Title Status
-- Used in: reportController.ts
SELECT 
  'UPDATE project_titles 
   SET status = $1, submission_date = NOW(), updated_at = NOW() 
   WHERE id = $2' AS query_description,
  'Parameters: (newStatus, projectTitleId)' AS params;

-- 17. Get Pending Project Titles
-- Used in: admin dashboard
SELECT 
  'SELECT * FROM project_titles 
   WHERE status = ''pending'' 
   ORDER BY created_at ASC' AS query_description,
  'Parameters: none' AS params;

-- =====================================================
-- SUBMISSIONS
-- =====================================================

-- 18. Create Submission
-- Used in: reportController.ts
SELECT 
  'INSERT INTO submissions 
   (id, project_title_id, student_id, student_name, file_url, week_number, year, status, created_at) 
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())' AS query_description,
  'Parameters: (submissionId, projectTitleId, studentId, studentName, fileUrl, weekNumber, year, status)' AS params;

-- 19. Get Submissions by Project
-- Used in: reportService.ts
SELECT 
  'SELECT * FROM submissions 
   WHERE project_title_id = $1 
   ORDER BY created_at DESC' AS query_description,
  'Parameters: (projectTitleId)' AS params;

-- 20. Get Submissions by Student
-- Used in: reportController.ts
SELECT 
  'SELECT * FROM submissions 
   WHERE student_id = $1 
   ORDER BY week_number DESC, year DESC' AS query_description,
  'Parameters: (studentId)' AS params;

-- 21. Get Weekly Submissions (week filter)
-- Used in: reportController.ts
SELECT 
  'SELECT * FROM submissions 
   WHERE week_number = $1 AND year = $2 
   ORDER BY student_id ASC' AS query_description,
  'Parameters: (weekNumber, year)' AS params;

-- 22. Get Latest Submission for Project
-- Used in: reportService.ts
SELECT 
  'SELECT * FROM submissions 
   WHERE project_title_id = $1 
   ORDER BY created_at DESC 
   LIMIT 1' AS query_description,
  'Parameters: (projectTitleId)' AS params;

-- =====================================================
-- NOTIFICATIONS
-- =====================================================

-- 23. Create Notification
-- Used in: notificationController.ts
SELECT 
  'INSERT INTO notifications 
   (id, user_id, title, message, type, is_read, created_at) 
   VALUES ($1, $2, $3, $4, $5, FALSE, NOW())' AS query_description,
  'Parameters: (notificationId, userId, title, message, type)' AS params;

-- 24. Get User Notifications
-- Used in: notificationController.ts
SELECT 
  'SELECT * FROM notifications 
   WHERE user_id = $1 
   ORDER BY created_at DESC 
   LIMIT $2 OFFSET $3' AS query_description,
  'Parameters: (userId, limit, offset)' AS params;

-- 25. Get Unread Notifications Count
-- Used in: notificationController.ts
SELECT 
  'SELECT COUNT(*) as unread_count 
   FROM notifications 
   WHERE user_id = $1 AND is_read = FALSE' AS query_description,
  'Parameters: (userId)' AS params;

-- 26. Mark Notification as Read
-- Used in: notificationController.ts
SELECT 
  'UPDATE notifications 
   SET is_read = TRUE 
   WHERE id = $1' AS query_description,
  'Parameters: (notificationId)' AS params;

-- 27. Mark All Notifications as Read
-- Used in: notificationController.ts
SELECT 
  'UPDATE notifications 
   SET is_read = TRUE 
   WHERE user_id = $1' AS query_description,
  'Parameters: (userId)' AS params;

-- 28. Delete Notification
-- Used in: notificationController.ts
SELECT 
  'DELETE FROM notifications WHERE id = $1' AS query_description,
  'Parameters: (notificationId)' AS params;

-- =====================================================
-- EMAIL VERIFICATION
-- =====================================================

-- 29. Store Verification Code
-- Used in: authController.ts
SELECT 
  'INSERT INTO verification_codes 
   (email, code, expires_at, user_data, created_at) 
   VALUES ($1, $2, $3, $4, NOW())' AS query_description,
  'Parameters: (email, code, expiresAt, userDataJSON)' AS params;

-- 30. Get Verification Code
-- Used in: authController.ts
SELECT 
  'SELECT code, expires_at, user_data 
   FROM verification_codes 
   WHERE email = $1' AS query_description,
  'Parameters: (email)' AS params;

-- 31. Delete Verification Code
-- Used in: authController.ts
SELECT 
  'DELETE FROM verification_codes WHERE email = $1' AS query_description,
  'Parameters: (email)' AS params;

-- =====================================================
-- PASSWORD RESET
-- =====================================================

-- 32. Store Password Reset CodeAfter those are migrated, we can remove the mock data imports and test the complete application using PostgreSQL only.
-- Used in: authController.ts
SELECT 
  'INSERT INTO password_reset_codes 
   (email, code, expires_at, created_at) 
   VALUES ($1, $2, $3, NOW())' AS query_description,
  'Parameters: (email, code, expiresAt)' AS params;

-- 33. Verify Password Reset Code
-- Used in: authController.ts
SELECT 
  'SELECT code, expires_at 
   FROM password_reset_codes 
   WHERE email = $1' AS query_description,
  'Parameters: (email)' AS params;

-- 34. Delete Password Reset Code
-- Used in: authController.ts
SELECT 
  'DELETE FROM password_reset_codes WHERE email = $1' AS query_description,
  'Parameters: (email)' AS params;

-- =====================================================
-- REPORTS
-- =====================================================

-- 35. Create Report
-- Used in: reportController.ts
SELECT 
  'INSERT INTO reports 
   (id, title, content, created_by, created_at, updated_at) 
   VALUES ($1, $2, $3, $4, NOW(), NOW())' AS query_description,
  'Parameters: (reportId, title, content, createdBy)' AS params;

-- 36. Get Report by ID
-- Used in: reportController.ts
SELECT 
  'SELECT * FROM reports WHERE id = $1' AS query_description,
  'Parameters: (reportId)' AS params;

-- 37. Get All Reports
-- Used in: reportController.ts
SELECT 
  'SELECT * FROM reports 
   ORDER BY created_at DESC 
   LIMIT $1 OFFSET $2' AS query_description,
  'Parameters: (limit, offset)' AS params;

-- 38. Update Report
-- Used in: reportController.ts
SELECT 
  'UPDATE reports 
   SET title = $1, content = $2, updated_at = NOW() 
   WHERE id = $3' AS query_description,
  'Parameters: (title, content, reportId)' AS params;

-- 39. Delete Report
-- Used in: reportController.ts
SELECT 
  'DELETE FROM reports WHERE id = $1' AS query_description,
  'Parameters: (reportId)' AS params;

-- =====================================================
-- STATISTICS & ANALYTICS
-- =====================================================

-- 40. Get Total Students Count
-- Used in: admin dashboard
SELECT 
  'SELECT COUNT(*) as total_students 
   FROM users 
   WHERE role = ''student''' AS query_description,
  'Parameters: none' AS params;

-- 41. Get Project Submissions Summary
-- Used in: admin dashboard
SELECT 
  'SELECT 
     pt.domain,
     COUNT(pt.id) as total_projects,
     COUNT(CASE WHEN pt.status = ''approved'' THEN 1 END) as approved,
     COUNT(CASE WHEN pt.status = ''pending'' THEN 1 END) as pending,
     COUNT(CASE WHEN pt.status = ''rejected'' THEN 1 END) as rejected
   FROM project_titles pt
   GROUP BY pt.domain' AS query_description,
  'Parameters: none' AS params;

-- 42. Get Weekly Submission Statistics
-- Used in: admin dashboard
SELECT 
  'SELECT 
     week_number,
     year,
     COUNT(*) as submission_count,
     COUNT(DISTINCT student_id) as unique_students
   FROM submissions
   GROUP BY week_number, year
   ORDER BY year DESC, week_number DESC' AS query_description,
  'Parameters: none' AS params;

-- 43. Get Student Progress (submissions per week)
-- Used in: student dashboard
SELECT 
  'SELECT 
     week_number,
     COUNT(*) as submissions_this_week
   FROM submissions
   WHERE student_id = $1
   GROUP BY week_number
   ORDER BY week_number DESC' AS query_description,
  'Parameters: (studentId)' AS params;

-- =====================================================
-- CLEANUP QUERIES (Use with caution!)
-- =====================================================

-- Delete all notifications for a user
-- DELETE FROM notifications WHERE user_id = $1;

-- Delete all submissions for a student
-- DELETE FROM submissions WHERE student_id = $1;

-- Delete user and all related data (cascades)
-- DELETE FROM users WHERE id = $1;

-- Clear expired verification codes
-- DELETE FROM verification_codes WHERE expires_at < EXTRACT(EPOCH FROM NOW())::BIGINT;

-- Clear expired password reset codes
-- DELETE FROM password_reset_codes WHERE expires_at < EXTRACT(EPOCH FROM NOW())::BIGINT;

-- =====================================================
-- TRANSACTION EXAMPLE (for atomic operations)
-- =====================================================

-- BEGIN;
-- INSERT INTO users (id, email, name, role, created_at) VALUES (...);
-- INSERT INTO user_passwords (user_id, password_hash) VALUES (...);
-- INSERT INTO student_profiles (id, user_id, ...) VALUES (...);
-- COMMIT;
-- -- Or ROLLBACK; if something fails
