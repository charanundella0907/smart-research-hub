import { apiRequest } from './api';

export const reportService = {
  async getWeeklySubmissions() {
    return apiRequest('/api/submissions/my-submissions');
  },
  async submitWeek1(data: Record<string, unknown>) {
    return apiRequest('/api/submissions/week1', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
