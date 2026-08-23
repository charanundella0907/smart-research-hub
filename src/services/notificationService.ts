import { apiRequest } from './api';

export const notificationService = {
  async getNotifications() {
    return apiRequest('/api/notifications');
  },
};
