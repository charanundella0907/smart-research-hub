import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { usersStore } from '../data/mockStore';
import { User } from '../models/User';

export interface AuthRequest extends Request {
  user?: User;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token missing' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ message: 'Invalid or expired session token' });
  }

  const user = usersStore.find((u) => u.id === decoded.id);
  if (!user) {
    return res.status(404).json({ message: 'User account not found' });
  }

  req.user = user;
  next();
}

export function requireRole(role: 'student' | 'admin') {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: `Forbidden: ${role} privilege required` });
    }
    next();
  };
}
