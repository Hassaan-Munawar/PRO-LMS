import { apiClient } from "../lib/apiClient";

export const analyticsService = {
  async getSummary(params = {}) {
    const response = await apiClient.get("/analytics/summary", { params });
    return response.data.data.summary;
  },

  async trackEvent(payload) {
    const response = await apiClient.post("/analytics/events", payload);
    return response.data.data.event;
  }
};
