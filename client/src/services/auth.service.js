import { apiClient } from "../lib/apiClient";

export const authService = {
  async register(payload) {
    const response = await apiClient.post("/auth/register", payload);
    return response.data.data;
  },

  async login(payload) {
    const response = await apiClient.post("/auth/login", payload);
    return response.data.data;
  },

  async logout(refreshToken) {
    const response = await apiClient.post("/auth/logout", { refreshToken });
    return response.data;
  },

  async getProfile() {
    const response = await apiClient.get("/profile/me");
    return response.data.data.user;
  },

  async updateProfile(payload) {
    const response = await apiClient.patch("/profile/me", payload);
    return response.data.data.user;
  },

  async changePassword(payload) {
    const response = await apiClient.patch("/profile/password", payload);
    return response.data;
  },

  async requestPasswordReset(email) {
    const response = await apiClient.post("/auth/forgot-password", { email });
    return response.data.data;
  },

  async resetPassword(payload) {
    const response = await apiClient.post("/auth/reset-password", payload);
    return response.data;
  },

  async verifyEmail(token) {
    const response = await apiClient.post("/auth/verify-email", { token });
    return response.data.data.user;
  }
};
