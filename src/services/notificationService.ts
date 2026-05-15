import { apiRequest } from './apiClient';
import type { NotificationItem } from '../types/customer';

export const notificationService = {
  async getNotifications(options: Record<string, string | number | undefined> = {}) {
    const params = new URLSearchParams();
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ notifications: NotificationItem[] }>(
      `/notifications${params.toString() ? `?${params.toString()}` : ''}`,
    );

    return {
      notifications: response.data.notifications,
      pagination: response.pagination,
    };
  },

  async getUnreadCount() {
    const response = await apiRequest<{ count: number }>('/notifications/unread-count');
    return response.data;
  },

  async markRead(id: string) {
    await apiRequest(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  async markAllRead() {
    await apiRequest('/notifications/read-all', {
      method: 'PATCH',
    });
  },

  async deleteNotification(id: string) {
    await apiRequest(`/notifications/${id}`, {
      method: 'DELETE',
    });
  },
};
