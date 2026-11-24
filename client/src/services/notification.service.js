import { apiClient } from "../lib/apiClient";

export const notificationService = {
  async list(params = {}) {
    const response = await apiClient.get("/notifications", { params });
    return {
      notifications: response.data.data.notifications,
      meta: response.data.meta
    };
  },

  async markRead(notificationId) {
    const response = await apiClient.patch(`/notifications/${notificationId}/read`);
    return response.data.data.notification;
  },

  async markAllRead() {
    const response = await apiClient.patch("/notifications/read-all");
    return response.data.data;
  }
};
