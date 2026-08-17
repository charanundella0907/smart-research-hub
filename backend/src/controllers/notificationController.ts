import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { notificationsStore } from '../data/mockStore';

export const notificationController = {
  async getNotifications(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const userNotifications = notificationsStore.filter(
      (n) => n.userId === req.user!.id || n.userId === 'all'
    );
    res.json(userNotifications);
  },

  async markAsRead(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const notif = notificationsStore.find((n) => n.id === id);
    if (notif) {
      notif.isRead = true;
    }
    res.json({ success: true, message: 'Notification marked as read' });
  },
};
