import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { emailService } from '../services/emailService';
import { usersStore, passwordStore, verificationCodes, studentProfilesStore } from '../data/mockStore';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';

export const authController = {
  async registerInitiate(req: Request, res: Response) {
    const { email, password, name, rollNumber, section } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    if (usersStore.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    verificationCodes[email.toLowerCase()] = {
      code,
      expiresAt: Date.now() + 10 * 60 * 1000,
      unverifiedUser: {
        id: `usr_${Date.now()}`,
        email: email.toLowerCase(),
        name,
        role: 'student',
        password,
        rollNumber: rollNumber || '22AI000',
        section: section || 'A',
      },
    };

    const sent = await emailService.sendOtp(email, code, name);
    res.json({
      message: 'Verification code generated and sent to email.',
      email,
      smtpDelivery: sent.success,
    });
  },

  async registerVerify(req: Request, res: Response) {
    const { email, code } = req.body;
    const record = verificationCodes[email?.toLowerCase()];

    if (!record || record.code !== code || Date.now() > record.expiresAt) {
      return res.status(400).json({ message: 'Invalid or expired verification code' });
    }

    const newUser: User = {
      id: record.unverifiedUser.id || `usr_${Date.now()}`,
      email: record.unverifiedUser.email!,
      name: record.unverifiedUser.name!,
      role: 'student',
      isEmailVerified: true,
      createdAt: new Date().toISOString(),
    };

    usersStore.push(newUser);
    passwordStore[newUser.id] = record.unverifiedUser.password;

    studentProfilesStore[newUser.id] = {
      id: `prof_${Date.now()}`,
      userId: newUser.id,
      name: newUser.name,
      email: newUser.email,
      rollNumber: record.unverifiedUser.rollNumber || '22AI000',
      section: record.unverifiedUser.section || 'A',
      photoUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
    };

    delete verificationCodes[email.toLowerCase()];
    const token = authService.generateAuthToken(newUser);

    res.json({
      token,
      user: newUser,
      message: 'Registration verified successfully',
    });
  },

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    const user = authService.findUserByEmail(email);

    if (!user || !authService.verifyPassword(user.id, password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = authService.generateAuthToken(user);
    res.json({ token, user, message: 'Logged in successfully' });
  },

  async getMe(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    res.json(req.user);
  },
};
