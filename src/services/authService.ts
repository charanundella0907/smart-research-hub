import { apiRequest } from './api';
import { User } from '../types';

export const authService = {
  async getProfile(): Promise<User> {
    return apiRequest<User>('/api/auth/me');
  },
  async updateProfile(updates: Partial<User>): Promise<User> {
    return apiRequest<User>('/api/auth/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },
};
