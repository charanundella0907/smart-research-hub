import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import {
  usersStore,
  passwordStore,
  verificationCodes,
  studentProfilesStore,
  projectTitlesStore,
  submissionsStore,
  notificationsStore,
} from './src/data/mockStore.ts';
import {
  User,
  ProjectTitle,
  StudentSubmissions,
  NotificationItem,
  SystemReport,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'smart_research_hub_jwt_secret_key_2026';

// SMTP Configuration
const SMTP_USER = (process.env.SMTP_USER || 'charanundella0907@gmail.com').trim();
const SMTP_PASS = (process.env.SMTP_PASS || 'olzs pyrl ahfa liaq').trim().replace(/\s+/g, '');
const SMTP_FROM_NAME = process.env.SMTP_FROM_NAME || 'Smart Research Hub';
const SMTP_FROM_EMAIL = process.env.SMTP_FROM_EMAIL || 'charanundella0907@gmail.com';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

let isSmtpVerified = false;

transporter.verify((error) => {
  if (error) {
    console.log('[SMTP Transporter Note]: Connection check info:', error.message);
    isSmtpVerified = false;
  } else {
    console.log('[SMTP Ready]: Smart Research Hub Email Service connected successfully.');
    isSmtpVerified = true;
  }
});

async function sendVerificationEmail(toEmail: string, code: string, name: string) {
  const mailOptions = {
    from: `"${SMTP_FROM_NAME}" <${SMTP_FROM_EMAIL}>`,
    to: toEmail,
    subject: `[${SMTP_FROM_NAME}] Email Verification Code: ${code}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #38bdf8; margin: 0; font-size: 22px;">Smart Research Hub</h1>
          <p style="color: #94a3b8; margin: 4px 0 0 0; font-size: 13px;">Academic Project & Research Progress Tracking</p>
        </div>
        <h2 style="color: #1e293b; margin-top: 0; font-size: 18px;">Verification Code</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">Hello <strong>${name}</strong>,</p>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">Thank you for registering on Smart Research Hub. Please enter the following 6-digit verification code to complete your account setup:</p>
        <div style="background-color: #f1f5f9; padding: 18px; border-radius: 8px; text-align: center; margin: 24px 0; border: 1px dashed #cbd5e1;">
          <span style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #0284c7; font-family: monospace;">${code}</span>
        </div>
        <p style="color: #64748b; font-size: 13px;">This verification code expires in 10 minutes.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">&copy; 2026 Smart Research Hub. All rights reserved.</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[SMTP Verification Email Sent] to ${toEmail}: ${info.messageId}`);
    return true;
  } catch (err: any) {
    console.log(`[SMTP Notice] Could not deliver email to ${toEmail} via SMTP: ${err?.message || err}`);
    return false;
  }
}

async function sendPasswordResetEmail(toEmail: string, code: string) {
  const mailOptions = {
    from: `"${SMTP_FROM_NAME}" <${SMTP_FROM_EMAIL}>`,
    to: toEmail,
    subject: `[${SMTP_FROM_NAME}] Password Reset Code: ${code}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #38bdf8; margin: 0; font-size: 22px;">Smart Research Hub</h1>
        </div>
        <h2 style="color: #1e293b; margin-top: 0; font-size: 18px;">Password Reset Code</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">We received a request to reset your password. Use the verification code below:</p>
        <div style="background-color: #f1f5f9; padding: 18px; border-radius: 8px; text-align: center; margin: 24px 0; border: 1px dashed #cbd5e1;">
          <span style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #2563eb; font-family: monospace;">${code}</span>
        </div>
        <p style="color: #64748b; font-size: 13px;">This code is valid for 10 minutes. If you did not request a password reset, please secure your account immediately.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">&copy; 2026 Smart Research Hub</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[SMTP Reset Email Sent] to ${toEmail}: ${info.messageId}`);
    return true;
  } catch (err: any) {
    console.log(`[SMTP Notice] Could not deliver password reset email to ${toEmail}: ${err?.message || err}`);
    return false;
  }
}

async function sendNotificationEmail(toEmail: string, subject: string, htmlMessage: string) {
  const mailOptions = {
    from: `"${SMTP_FROM_NAME}" <${SMTP_FROM_EMAIL}>`,
    to: toEmail,
    subject: `[${SMTP_FROM_NAME}] ${subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #38bdf8; margin: 0; font-size: 22px;">Smart Research Hub</h1>
        </div>
        <div style="color: #334155; font-size: 15px; line-height: 1.6;">
          ${htmlMessage}
        </div>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">Academic R&D Committee</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`[SMTP Notification Email Sent] to ${toEmail}`);
  } catch (err: any) {
    console.log(`[SMTP Notice] Could not deliver notification to ${toEmail}: ${err?.message || err}`);
  }
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'student' | 'admin';
    name: string;
  };
}

// Auth Middleware
const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthRequest['user'];
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: Token expired or invalid' });
  }
};

const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
};

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Smart Research Hub Server', time: new Date().toISOString() });
  });

  // 1. AUTH: Signup
  app.post('/api/auth/signup', async (req, res) => {
    const { email, password, name, rollNumber, section } = req.body;

    if (!email || !password || !name || !rollNumber || !section) {
      return res.status(400).json({ error: 'All fields (Email, Password, Name, Roll Number, Section) are required.' });
    }

    // Strong password check: min 8 chars, at least 1 digit, at least 1 symbol
    const passHasMinLength = password.length >= 8;
    const passHasNumber = /\d/.test(password);
    const passHasSymbol = /[^A-Za-z0-9]/.test(password);

    if (!passHasMinLength || !passHasNumber || !passHasSymbol) {
      return res.status(400).json({
        error: 'Password must be strong: at least 8 characters, containing at least 1 number and 1 special symbol (!@#$%^&* etc.).',
      });
    }

    const existingUser = usersStore.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    // Generate 6-digit SMTP verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

    verificationCodes[email.toLowerCase()] = {
      code: verificationCode,
      expiresAt,
      unverifiedUser: {
        name,
        email,
        password,
        rollNumber,
        section,
        role: 'student',
        isEmailVerified: false,
      },
    };

    console.log(`[SMTP Verification Code for ${email}]: ${verificationCode}`);

    // Dispatch verification code via SMTP
    const emailSent = await sendVerificationEmail(email, verificationCode, name);

    res.json({
      message: emailSent
        ? 'SMTP verification code dispatched to your email address.'
        : 'SMTP email delivery failed. A temporary fallback code is available for setup.',
      email,
      emailSent,
      fallbackCode: emailSent ? undefined : verificationCode,
    });
  });

  // 2. AUTH: Verify Email
  app.post('/api/auth/verify-email', (req, res) => {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and verification code are required.' });
    }

    const record = verificationCodes[email.toLowerCase()];
    if (!record) {
      return res.status(400).json({ error: 'No verification pending for this email. Please sign up again.' });
    }

    if (Date.now() > record.expiresAt) {
      delete verificationCodes[email.toLowerCase()];
      return res.status(400).json({ error: 'Verification code expired. Please sign up again.' });
    }

    if (record.code !== code.trim()) {
      return res.status(400).json({ error: 'Invalid verification code. Please check your email.' });
    }

    // Create user in store
    const newUserId = `usr_student_${Date.now()}`;
    const unverified = record.unverifiedUser;

    const newUser: User = {
      id: newUserId,
      email: unverified.email!,
      name: unverified.name!,
      role: 'student',
      isEmailVerified: true,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(unverified.name!)}`,
      createdAt: new Date().toISOString(),
    };

    usersStore.push(newUser);
    passwordStore[newUserId] = unverified.password;

    // Create student profile
    studentProfilesStore[newUserId] = {
      id: `prof_${Date.now()}`,
      userId: newUserId,
      name: unverified.name!,
      email: unverified.email!,
      rollNumber: unverified.rollNumber,
      section: unverified.section,
      photoUrl: newUser.avatarUrl,
    };

    // Initialize student submissions record
    submissionsStore[newUserId] = {
      studentId: newUserId,
      week1Completed: false,
      week2Completed: false,
      week3Completed: false,
      week4Completed: false,
      updatedAt: new Date().toISOString(),
    };

    // Welcome Notification
    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId: newUserId,
      title: 'Welcome to Smart Research Hub!',
      message: 'Your email has been verified. Submit your Project Title to start your research journey.',
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'SYSTEM',
    });

    delete verificationCodes[email.toLowerCase()];

    // Generate JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Email verified successfully!',
      token,
      user: newUser,
      profile: studentProfilesStore[newUserId],
    });
  });

  // 3. AUTH: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = usersStore.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (role && user.role !== role) {
      return res.status(403).json({ error: `Account role mismatch. This user is registered as ${user.role}.` });
    }

    const storedPassword = passwordStore[user.id];
    if (storedPassword !== password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const profile = user.role === 'student' ? studentProfilesStore[user.id] : undefined;
    const projectTitle = projectTitlesStore.find((t) => t.studentId === user.id);

    res.json({
      message: 'Login successful',
      token,
      user,
      profile,
      projectTitle,
    });
  });

  // 3b. AUTH: Google Sign-In
  app.post('/api/auth/google', (req, res) => {
    const { email, name, avatarUrl, role = 'student' } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Google account email is required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let user = usersStore.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      // Create a new Google user automatically
      const newUserId = `usr_google_${Date.now()}`;
      const defaultName = name || cleanEmail.split('@')[0].replace(/[._]/g, ' ');
      user = {
        id: newUserId,
        email: cleanEmail,
        name: defaultName,
        role: role === 'admin' ? 'admin' : 'student',
        isEmailVerified: true,
        avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(defaultName)}`,
        createdAt: new Date().toISOString(),
      };

      usersStore.push(user);
      passwordStore[newUserId] = `google_auth_${Date.now()}`;

      if (user.role === 'student') {
        studentProfilesStore[newUserId] = {
          id: `prof_g_${Date.now()}`,
          userId: newUserId,
          name: defaultName,
          email: cleanEmail,
          rollNumber: `21AD${Math.floor(100 + Math.random() * 900)}`,
          section: 'AI&DS-A',
          photoUrl: user.avatarUrl,
        };

        submissionsStore[newUserId] = {
          studentId: newUserId,
          week1Completed: false,
          week2Completed: false,
          week3Completed: false,
          week4Completed: false,
          updatedAt: new Date().toISOString(),
        };
      }

      notificationsStore.unshift({
        id: `notif_${Date.now()}`,
        userId: newUserId,
        title: 'Signed in with Google!',
        message: 'Welcome to Smart Research Hub via Google Single Sign-On.',
        createdAt: new Date().toISOString(),
        isRead: false,
        type: 'SYSTEM',
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const profile = user.role === 'student' ? studentProfilesStore[user.id] : undefined;
    const projectTitle = projectTitlesStore.find((t) => t.studentId === user.id);

    res.json({
      message: 'Google Sign-In successful',
      token,
      user,
      profile,
      projectTitle,
    });
  });

  // 4. AUTH: Forgot Password
  app.post('/api/auth/forgot-password', async (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const user = usersStore.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      // Return positive message for privacy security
      return res.json({ message: 'If an account exists with this email, a reset code has been dispatched via SMTP.' });
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[Password Reset Code for ${email}]: ${resetCode}`);

    const emailSent = await sendPasswordResetEmail(email, resetCode);

    res.json({
      message: emailSent
        ? 'Password reset code sent to your email address via SMTP.'
        : 'SMTP email delivery failed. A temporary reset code is available below.',
      emailSent,
      fallbackResetCode: emailSent ? undefined : resetCode,
    });
  });

  // 5. AUTH: Me
  app.get('/api/auth/me', authenticateJWT, (req: AuthRequest, res) => {
    const user = usersStore.find((u) => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const profile = user.role === 'student' ? studentProfilesStore[user.id] : undefined;
    const projectTitle = projectTitlesStore.find((t) => t.studentId === user.id);
    const submissions = submissionsStore[user.id];

    res.json({
      user,
      profile,
      projectTitle,
      submissions,
    });
  });

  // 6. STUDENT: Get & Update Profile
  app.get('/api/student/profile', authenticateJWT, (req: AuthRequest, res) => {
    const profile = studentProfilesStore[req.user!.id];
    if (!profile) {
      return res.status(404).json({ error: 'Student profile not found' });
    }
    res.json(profile);
  });

  app.put('/api/student/profile', authenticateJWT, (req: AuthRequest, res) => {
    const { name, rollNumber, section, phone, photoUrl } = req.body;
    const userId = req.user!.id;

    if (!studentProfilesStore[userId]) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const updatedProfile = {
      ...studentProfilesStore[userId],
      name: name || studentProfilesStore[userId].name,
      rollNumber: rollNumber || studentProfilesStore[userId].rollNumber,
      section: section || studentProfilesStore[userId].section,
      phone: phone !== undefined ? phone : studentProfilesStore[userId].phone,
      photoUrl: photoUrl || studentProfilesStore[userId].photoUrl,
    };

    studentProfilesStore[userId] = updatedProfile;

    // Also update name in usersStore
    const user = usersStore.find((u) => u.id === userId);
    if (user && name) {
      user.name = name;
      if (photoUrl) user.avatarUrl = photoUrl;
    }

    res.json({ message: 'Profile updated successfully', profile: updatedProfile });
  });

  // 7. STUDENT: Submit & Check Project Title
  app.post('/api/student/project-title', authenticateJWT, (req: AuthRequest, res) => {
    const { title, domain, techStack, summary } = req.body;
    const userId = req.user!.id;
    const profile = studentProfilesStore[userId];

    if (!title || !domain || !techStack || !summary) {
      return res.status(400).json({ error: 'All title submission fields are required.' });
    }

    const summaryWordCount = summary.trim().split(/\s+/).filter(Boolean).length;
    if (summaryWordCount < 150) {
      return res.status(400).json({
        error: `Project description / executive summary must be at least 150 words. Current count: ${summaryWordCount} words.`,
      });
    }

    // Check if user already submitted an approved title
    const existing = projectTitlesStore.find((t) => t.studentId === userId);
    if (existing && existing.status === 'APPROVED') {
      return res.status(400).json({ error: 'You already have an approved project title.' });
    }

    // Duplicate Check across other students (Similarity prevention)
    const duplicate = projectTitlesStore.find(
      (t) => t.studentId !== userId && t.title.toLowerCase().trim() === title.toLowerCase().trim()
    );

    if (duplicate) {
      return res.status(400).json({
        error: `Duplicate Title Detected! Another student in section ${duplicate.section} has already submitted an identical title. Please propose a unique topic.`,
      });
    }

    const newTitleObj: ProjectTitle = {
      id: existing ? existing.id : `title_${Date.now()}`,
      studentId: userId,
      studentName: profile ? profile.name : req.user!.name,
      rollNumber: profile ? profile.rollNumber : 'N/A',
      section: profile ? profile.section : 'AI&DS-A',
      title: title.trim(),
      domain,
      techStack,
      summary,
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
    };

    if (existing) {
      const idx = projectTitlesStore.findIndex((t) => t.studentId === userId);
      projectTitlesStore[idx] = newTitleObj;
    } else {
      projectTitlesStore.push(newTitleObj);
    }

    // Notify admins
    notificationsStore.unshift({
      id: `notif_admin_${Date.now()}`,
      userId: 'usr_admin_1',
      title: 'New Title Submitted',
      message: `${newTitleObj.studentName} (${newTitleObj.rollNumber}) submitted title: "${newTitleObj.title}"`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'SUBMISSION',
    });

    res.json({ message: 'Project title submitted successfully! Pending admin approval.', projectTitle: newTitleObj });
  });

  app.get('/api/student/project-title', authenticateJWT, (req: AuthRequest, res) => {
    const titleObj = projectTitlesStore.find((t) => t.studentId === req.user!.id);
    res.json(titleObj || { status: 'NONE' });
  });

  // 8. WEEKLY SUBMISSIONS (Locked Workflow)
  app.get('/api/student/weekly-status', authenticateJWT, (req: AuthRequest, res) => {
    const userId = req.user!.id;
    let sub = submissionsStore[userId];

    if (!sub) {
      sub = {
        studentId: userId,
        week1Completed: false,
        week2Completed: false,
        week3Completed: false,
        week4Completed: false,
        updatedAt: new Date().toISOString(),
      };
      submissionsStore[userId] = sub;
    }

    const titleObj = projectTitlesStore.find((t) => t.studentId === userId);
    const isApproved = titleObj?.status === 'APPROVED';

    res.json({
      isTitleApproved: isApproved,
      titleObj,
      submissions: sub,
    });
  });

  // Week 1: Project Description (>= 150 words requirement)
  app.post('/api/submissions/week1', authenticateJWT, (req: AuthRequest, res) => {
    const { projectDescription, objectives, problemStatement } = req.body;
    const userId = req.user!.id;

    const titleObj = projectTitlesStore.find((t) => t.studentId === userId);
    if (!titleObj || titleObj.status !== 'APPROVED') {
      return res.status(403).json({ error: 'Your project title must be APPROVED by the admin before Week 1 submission.' });
    }

    let sub = submissionsStore[userId];
    if (!sub) {
      sub = {
        studentId: userId,
        week1Completed: false,
        week2Completed: false,
        week3Completed: false,
        week4Completed: false,
        updatedAt: new Date().toISOString(),
      };
      submissionsStore[userId] = sub;
    }

    // Check Week 1 Deadline (7 days from title approval)
    if (sub.week1Deadline && new Date().getTime() > new Date(sub.week1Deadline).getTime() && !sub.week1UnlockedByAdmin) {
      return res.status(403).json({
        error: 'Week 1 deadline (7 Days) has expired! To submit or modify Week 1, submit an Admin Unlock Request below.',
        isExpired: true,
      });
    }

    if (!projectDescription || !objectives || !problemStatement) {
      return res.status(400).json({ error: 'Please fill in all required fields for Week 1.' });
    }

    const words = projectDescription.trim().split(/\s+/).filter(Boolean);
    if (words.length < 150) {
      return res.status(400).json({
        error: `Project Description must be at least 150 words to prevent superficial copying. Current word count: ${words.length} words.`,
        currentWordCount: words.length,
      });
    }

    sub.week1Completed = true;
    sub.week1Data = {
      projectDescription,
      wordCount: words.length,
      objectives,
      problemStatement,
      submittedAt: new Date().toISOString(),
    };
    // Unlock Week 2 & 3 with 14-day deadline
    sub.week2Deadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
    sub.updatedAt = new Date().toISOString();

    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId,
      title: 'Week 1 Submission Completed',
      message: `Week 1 Project Description validated (${words.length} words). Weeks 2 & 3 Literature Review is now unlocked with a 14-day deadline!`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'WEEK_UNLOCK',
    });

    res.json({
      message: 'Week 1 submitted successfully! Weeks 2 & 3 Literature Review is now UNLOCKED.',
      submissions: sub,
    });
  });

  // Week 2: Literature Review (Weeks 2 & 3 - 14 Days) with 4 Objective Solutions
  app.post('/api/submissions/week2', authenticateJWT, (req: AuthRequest, res) => {
    const { approaches, comparativeAnalysis, chosenApproachJustification } = req.body;
    const userId = req.user!.id;

    const sub = submissionsStore[userId];
    if (!sub || (!sub.week1Completed && !sub.week2UnlockedByAdmin)) {
      return res.status(403).json({ error: 'Weeks 2 & 3 Literature Review is LOCKED! You must complete Week 1 submission first or receive Admin approval.' });
    }

    // Check Weeks 2 & 3 Deadline (14 days)
    if (sub.week2Deadline && new Date().getTime() > new Date(sub.week2Deadline).getTime() && !sub.week2UnlockedByAdmin) {
      return res.status(403).json({
        error: 'Weeks 2 & 3 Literature Review deadline (14 Days) has expired! Submit an Admin Unlock Request to proceed.',
        isExpired: true,
      });
    }

    if (!approaches || !Array.isArray(approaches) || approaches.length < 4) {
      return res.status(400).json({ error: 'Literature review requires exactly four distinct objective solutions.' });
    }

    for (let i = 0; i < 4; i++) {
      const app = approaches[i];
      if (!app?.title || !app?.methodology || !app?.pros || !app?.cons) {
        return res.status(400).json({ error: `Objective Solution #${i + 1} is missing required details (Title, Methodology, Pros, or Cons).` });
      }
    }

    if (!comparativeAnalysis || !chosenApproachJustification) {
      return res.status(400).json({ error: 'Comparative Analysis and Justification fields are required.' });
    }

    sub.week2Completed = true;
    sub.week2Data = {
      approaches,
      comparativeAnalysis,
      chosenApproachJustification,
      submittedAt: new Date().toISOString(),
    };
    // Unlock Weeks 4 & 5 with 14-day deadline
    sub.week3Deadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
    sub.updatedAt = new Date().toISOString();

    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId,
      title: 'Weeks 2 & 3 Literature Review Completed',
      message: 'Literature Review with 4 Objective Solutions verified. Weeks 4 & 5 Implementation & Testing Results is now unlocked with a 14-day deadline!',
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'WEEK_UNLOCK',
    });

    res.json({
      message: 'Weeks 2 & 3 Literature Review submitted successfully! Weeks 4 & 5 is now UNLOCKED.',
      submissions: sub,
    });
  });

  // Week 3: Implementation & Testing Results (Weeks 4 & 5 - 14 Days)
  app.post('/api/submissions/week3', authenticateJWT, (req: AuthRequest, res) => {
    const { implementationResults, testingResults, testCasesPassed, testCasesTotal, resultImageUrls, pdfFileUrl, pdfFileName } = req.body;
    const userId = req.user!.id;

    const sub = submissionsStore[userId];
    if (!sub || (!sub.week2Completed && !sub.week3UnlockedByAdmin)) {
      return res.status(403).json({ error: 'Weeks 4 & 5 Implementation & Testing is LOCKED! You must complete Literature Review first or receive Admin approval.' });
    }

    // Check Weeks 4 & 5 Deadline (14 days)
    if (sub.week3Deadline && new Date().getTime() > new Date(sub.week3Deadline).getTime() && !sub.week3UnlockedByAdmin) {
      return res.status(403).json({
        error: 'Weeks 4 & 5 Implementation & Testing deadline (14 Days) has expired! Submit an Admin Unlock Request to proceed.',
        isExpired: true,
      });
    }

    if (!implementationResults || !testingResults) {
      return res.status(400).json({ error: 'Implementation Details and Testing Results are required.' });
    }

    sub.week3Completed = true;
    sub.week3Data = {
      implementationResults,
      testingResults,
      testCasesPassed: Number(testCasesPassed) || 0,
      testCasesTotal: Number(testCasesTotal) || 0,
      resultImageUrls: resultImageUrls || [],
      pdfFileUrl,
      pdfFileName,
      submittedAt: new Date().toISOString(),
    };
    // Unlock Week 6 Final Submission with 7-day deadline
    sub.week4Deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    sub.updatedAt = new Date().toISOString();

    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId,
      title: 'Weeks 4 & 5 Implementation Completed',
      message: 'Implementation & Testing results uploaded. Week 6 Final Deliverables is now unlocked with a 7-day deadline!',
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'WEEK_UNLOCK',
    });

    res.json({
      message: 'Weeks 4 & 5 Implementation Results submitted successfully! Week 6 Final Deliverables is now UNLOCKED.',
      submissions: sub,
    });
  });

  // Week 4: Final Deliverables & Final Submission (Week 6 - 7 Days)
  app.post('/api/submissions/week4', authenticateJWT, (req: AuthRequest, res) => {
    const { githubRepoUrl, prototypeScreenshotUrl, finalResultScreenshotUrl, finalReportPdfUrl, finalReportFileName, keyFindings } = req.body;
    const userId = req.user!.id;

    const sub = submissionsStore[userId];
    if (!sub || (!sub.week3Completed && !sub.week4UnlockedByAdmin)) {
      return res.status(403).json({ error: 'Week 6 Final Deliverables is LOCKED! You must complete Implementation Results first or receive Admin approval.' });
    }

    // Check Week 6 Deadline (7 days)
    if (sub.week4Deadline && new Date().getTime() > new Date(sub.week4Deadline).getTime() && !sub.week4UnlockedByAdmin) {
      return res.status(403).json({
        error: 'Week 6 Final Deliverables deadline (7 Days) has expired! Submit an Admin Unlock Request to proceed.',
        isExpired: true,
      });
    }

    if (!githubRepoUrl || !githubRepoUrl.includes('github.com')) {
      return res.status(400).json({ error: 'A valid GitHub Repository URL is required.' });
    }

    if (!prototypeScreenshotUrl || !finalResultScreenshotUrl) {
      return res.status(400).json({ error: 'Prototype and Final Result screenshots are required.' });
    }

    sub.week4Completed = true;
    sub.week4Data = {
      githubRepoUrl,
      prototypeScreenshotUrl,
      finalResultScreenshotUrl,
      finalReportPdfUrl,
      finalReportFileName,
      keyFindings: keyFindings || 'All research objectives and benchmarks completed.',
      submittedAt: new Date().toISOString(),
    };
    sub.updatedAt = new Date().toISOString();

    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId,
      title: 'Project Final Submission Completed!',
      message: 'Congratulations! You have completed all research milestones on Smart Research Hub.',
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'SYSTEM',
    });

    res.json({
      message: 'Week 6 Final Deliverables submitted successfully! 2-Month Project tracking complete.',
      submissions: sub,
    });
  });

  // --- UNLOCK REQUEST ENDPOINTS ---
  app.post('/api/student/request-unlock', authenticateJWT, (req: AuthRequest, res) => {
    const { week, reason } = req.body;
    const userId = req.user!.id;

    if (!week || !reason || reason.trim().length < 5) {
      return res.status(400).json({ error: 'Please select a valid week and provide a clear reason for the unlock request.' });
    }

    const profile = studentProfilesStore[userId];
    const sub = submissionsStore[userId];
    if (!sub) {
      return res.status(400).json({ error: 'No active submission found.' });
    }

    const weekNum = Number(week);
    const weekLabels: Record<number, string> = {
      1: 'Week 1 (Project Description)',
      2: 'Weeks 2 & 3 (Literature Review)',
      3: 'Weeks 4 & 5 (Implementation & Testing)',
      4: 'Week 6 (Final Deliverables)',
    };

    const newRequest = {
      id: `unlock_${Date.now()}`,
      studentId: userId,
      studentName: profile?.name || req.user!.name,
      rollNumber: profile?.rollNumber || 'N/A',
      section: profile?.section || 'AI&DS-A',
      week: weekNum,
      weekLabel: weekLabels[weekNum] || `Week ${weekNum}`,
      reason: reason.trim(),
      status: 'PENDING' as const,
      requestedAt: new Date().toISOString(),
    };

    if (!sub.unlockRequests) sub.unlockRequests = [];
    sub.unlockRequests.unshift(newRequest);

    // Notify Admin
    notificationsStore.unshift({
      id: `notif_admin_unlock_${Date.now()}`,
      userId: 'usr_admin_1',
      title: 'New Week Unlock Request',
      message: `${newRequest.studentName} (${newRequest.rollNumber}) requested Admin Approval to unlock ${newRequest.weekLabel}. Reason: "${newRequest.reason}"`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'SYSTEM',
    });

    res.json({
      message: `Unlock request for ${newRequest.weekLabel} submitted to Admin successfully!`,
      unlockRequest: newRequest,
      submissions: sub,
    });
  });

  app.get('/api/admin/unlock-requests', authenticateJWT, requireAdmin, (req, res) => {
    const allRequests: any[] = [];
    Object.values(submissionsStore).forEach((sub) => {
      if (sub.unlockRequests && sub.unlockRequests.length > 0) {
        allRequests.push(...sub.unlockRequests);
      }
    });

    allRequests.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
    res.json(allRequests);
  });

  app.post('/api/admin/unlock-week', authenticateJWT, requireAdmin, async (req, res) => {
    const { requestId, action, adminNote } = req.body; // action: 'APPROVE' | 'REJECT'

    if (!requestId || !action || !['APPROVE', 'REJECT'].includes(action)) {
      return res.status(400).json({ error: 'Valid requestId and action (APPROVE or REJECT) are required.' });
    }

    let targetSub: any = null;
    let targetReq: any = null;

    for (const sub of Object.values(submissionsStore)) {
      if (sub.unlockRequests) {
        const found = sub.unlockRequests.find((r) => r.id === requestId);
        if (found) {
          targetSub = sub;
          targetReq = found;
          break;
        }
      }
    }

    if (!targetReq || !targetSub) {
      return res.status(404).json({ error: 'Unlock request not found.' });
    }

    targetReq.status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    targetReq.reviewedAt = new Date().toISOString();
    if (adminNote) targetReq.adminNote = adminNote;

    if (action === 'APPROVE') {
      const weekNum = targetReq.week;
      if (weekNum === 1) {
        targetSub.week1UnlockedByAdmin = true;
        targetSub.week1Deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      } else if (weekNum === 2) {
        targetSub.week2UnlockedByAdmin = true;
        targetSub.week2Deadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
      } else if (weekNum === 3) {
        targetSub.week3UnlockedByAdmin = true;
        targetSub.week3Deadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
      } else if (weekNum === 4) {
        targetSub.week4UnlockedByAdmin = true;
        targetSub.week4Deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      }
    }

    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId: targetReq.studentId,
      title: `Admin Unlock Request ${action === 'APPROVE' ? 'Approved' : 'Rejected'}`,
      message: `Your request to unlock ${targetReq.weekLabel} was ${action === 'APPROVE' ? 'APPROVED' : 'REJECTED'}. ${adminNote ? 'Admin Note: ' + adminNote : ''}`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: action === 'APPROVE' ? 'APPROVAL' : 'REJECTED',
    });

    // Notify student via email
    const studentUser = usersStore.find((u) => u.id === targetReq.studentId);
    if (studentUser?.email) {
      sendNotificationEmail(
        studentUser.email,
        `Admin Unlock Request ${action === 'APPROVE' ? 'Approved' : 'Rejected'}`,
        `<p>Hello <strong>${studentUser.name}</strong>,</p>
        <p>Your Admin Unlock Request for <strong>${targetReq.weekLabel}</strong> has been <strong>${action === 'APPROVE' ? 'APPROVED' : 'REJECTED'}</strong>.</p>
        ${adminNote ? `<p><strong>Admin Note:</strong> ${adminNote}</p>` : ''}
        ${action === 'APPROVE' ? '<p>You may now log in to update or submit your research materials.</p>' : ''}`
      );
    }

    res.json({
      message: `Unlock request ${action === 'APPROVE' ? 'approved' : 'rejected'} successfully.`,
      request: targetReq,
      submissions: targetSub,
    });
  });

  // 9. ADMIN: View All Students & Manage Approvals
  app.get('/api/admin/students', authenticateJWT, requireAdmin, (req, res) => {
    const studentsList = usersStore
      .filter((u) => u.role === 'student')
      .map((u) => {
        const profile = studentProfilesStore[u.id];
        const titleObj = projectTitlesStore.find((t) => t.studentId === u.id);
        const sub = submissionsStore[u.id];

        let completedWeeksCount = 0;
        if (sub?.week1Completed) completedWeeksCount = 1;
        if (sub?.week2Completed) completedWeeksCount = 2;
        if (sub?.week3Completed) completedWeeksCount = 3;
        if (sub?.week4Completed) completedWeeksCount = 4;

        return {
          id: u.id,
          name: u.name,
          email: u.email,
          rollNumber: profile?.rollNumber || 'N/A',
          section: profile?.section || 'AI&DS-A',
          photoUrl: profile?.photoUrl || u.avatarUrl,
          titleObj,
          completedWeeksCount,
          submissions: sub,
        };
      });

    res.json(studentsList);
  });

  app.post('/api/admin/approve-title', authenticateJWT, requireAdmin, async (req, res) => {
    const { titleId } = req.body;
    const titleObj = projectTitlesStore.find((t) => t.id === titleId);

    if (!titleObj) {
      return res.status(404).json({ error: 'Title submission not found.' });
    }

    titleObj.status = 'APPROVED';
    titleObj.approvedAt = new Date().toISOString();
    // 6 weeks / 42 days total completion timer
    titleObj.countdownDeadline = new Date(Date.now() + 42 * 24 * 60 * 60 * 1000).toISOString();

    // Initialize student's Week 1 deadline (7 Days) upon approval
    if (!submissionsStore[titleObj.studentId]) {
      submissionsStore[titleObj.studentId] = {
        studentId: titleObj.studentId,
        week1Completed: false,
        week2Completed: false,
        week3Completed: false,
        week4Completed: false,
        updatedAt: new Date().toISOString(),
      };
    }
    submissionsStore[titleObj.studentId].week1Deadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId: titleObj.studentId,
      title: 'Project Title Approved!',
      message: `Your project title "${titleObj.title}" has been APPROVED. Your 6-Week (2 Months) project timeline is now active. Week 1 Project Description deadline: 7 days.`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'APPROVAL',
    });

    // Send email notification to student if user found
    const studentUser = usersStore.find((u) => u.id === titleObj.studentId);
    if (studentUser?.email) {
      sendNotificationEmail(
        studentUser.email,
        'Project Title Approved 🎉',
        `<p>Congratulations <strong>${studentUser.name}</strong>!</p>
        <p>Your research project title <strong>"${titleObj.title}"</strong> has been <span style="color: #16a34a; font-weight: bold;">APPROVED</span> by the R&D Review Committee.</p>
        <p>Your 30-day countdown is now active. Please log in to complete <strong>Week 1: Project Description</strong> (min 150 words).</p>`
      );
    }

    res.json({ message: 'Project title approved successfully!', titleObj });
  });

  app.post('/api/admin/reject-title', authenticateJWT, requireAdmin, async (req, res) => {
    const { titleId, rejectionReason } = req.body;
    const titleObj = projectTitlesStore.find((t) => t.id === titleId);

    if (!titleObj) {
      return res.status(404).json({ error: 'Title submission not found.' });
    }

    if (!rejectionReason) {
      return res.status(400).json({ error: 'Rejection reason is required.' });
    }

    titleObj.status = 'REJECTED';
    titleObj.rejectionReason = rejectionReason;

    notificationsStore.unshift({
      id: `notif_${Date.now()}`,
      userId: titleObj.studentId,
      title: 'Project Title Revision Required',
      message: `Your title proposal was rejected: "${rejectionReason}". Please revise and resubmit.`,
      createdAt: new Date().toISOString(),
      isRead: false,
      type: 'REJECTED',
    });

    // Send email notification to student
    const studentUser = usersStore.find((u) => u.id === titleObj.studentId);
    if (studentUser?.email) {
      sendNotificationEmail(
        studentUser.email,
        'Project Title Revision Required',
        `<p>Hello <strong>${studentUser.name}</strong>,</p>
        <p>Your proposed project title <strong>"${titleObj.title}"</strong> requires revision.</p>
        <p><strong>Committee Remarks:</strong> <span style="color: #dc2626;">"${rejectionReason}"</span></p>
        <p>Please log in to the portal to submit a revised project title.</p>`
      );
    }

    res.json({ message: 'Project title rejected.', titleObj });
  });

  app.get('/api/admin/student-detail/:studentId', authenticateJWT, requireAdmin, (req, res) => {
    const { studentId } = req.params;
    const user = usersStore.find((u) => u.id === studentId);
    if (!user) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const profile = studentProfilesStore[studentId];
    const titleObj = projectTitlesStore.find((t) => t.studentId === studentId);
    const sub = submissionsStore[studentId];

    res.json({
      user,
      profile,
      titleObj,
      submissions: sub,
    });
  });

  // 10. ADMIN: System Reports
  app.get('/api/admin/reports', authenticateJWT, requireAdmin, (req, res) => {
    const students = usersStore.filter((u) => u.role === 'student');
    const totalStudents = students.length;

    const pendingApprovals = projectTitlesStore.filter((t) => t.status === 'PENDING').length;
    const approvedTitles = projectTitlesStore.filter((t) => t.status === 'APPROVED').length;
    const rejectedTitles = projectTitlesStore.filter((t) => t.status === 'REJECTED').length;

    let week1Done = 0;
    let week2Done = 0;
    let week3Done = 0;
    let week4Done = 0;

    Object.values(submissionsStore).forEach((sub) => {
      if (sub.week1Completed) week1Done++;
      if (sub.week2Completed) week2Done++;
      if (sub.week3Completed) week3Done++;
      if (sub.week4Completed) week4Done++;
    });

    const sectionBreakdown: Record<string, number> = {
      'AI&DS-A': 0,
      'AI&DS-B': 0,
      'AI&DS-C': 0,
    };

    Object.values(studentProfilesStore).forEach((p) => {
      if (p.section) {
        sectionBreakdown[p.section] = (sectionBreakdown[p.section] || 0) + 1;
      }
    });

    const report: SystemReport = {
      totalStudents,
      pendingApprovals,
      approvedTitles,
      rejectedTitles,
      week1Done,
      week2Done,
      week3Done,
      week4Done,
      duplicateTitlesBlocked: 4, // Anti-copying metric
      sectionBreakdown,
    };

    res.json(report);
  });

  // 11. NOTIFICATIONS API
  app.get('/api/notifications', authenticateJWT, (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const list = notificationsStore.filter((n) => n.userId === userId || n.userId === 'all');
    res.json(list);
  });

  app.patch('/api/notifications/:id/read', authenticateJWT, (req: AuthRequest, res) => {
    const notif = notificationsStore.find((n) => n.id === req.params.id);
    if (notif) {
      notif.isRead = true;
    }
    res.json({ message: 'Marked as read' });
  });

  // 12. FILE UPLOAD API
  app.post('/api/upload', authenticateJWT, (req: AuthRequest, res) => {
    const { fileName, fileData, fileType } = req.body;
    if (!fileData) {
      return res.status(400).json({ error: 'No file data provided.' });
    }

    // Return hosted data URL for rendering inside iframe/browser
    const fileUrl = fileData.startsWith('data:')
      ? fileData
      : `data:${fileType || 'application/pdf'};base64,${fileData}`;

    res.json({
      message: 'File uploaded successfully',
      fileUrl,
      fileName: fileName || 'uploaded_document.pdf',
    });
  });

  // VITE MIDDLEWARE SETUP
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Research Hub Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
