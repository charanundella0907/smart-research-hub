import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { studentProfilesStore, usersStore } from '../data/mockStore';

export const userController = {
  async getProfile(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const profile = studentProfilesStore[req.user.id];
    res.json(profile || req.user);
  },

  async updateProfile(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const user = usersStore.find((u) => u.id === req.user!.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    Object.assign(user, req.body);
    if (studentProfilesStore[user.id]) {
      Object.assign(studentProfilesStore[user.id], req.body);
    }

    res.json({ user, message: 'Profile updated successfully' });
  },
};
