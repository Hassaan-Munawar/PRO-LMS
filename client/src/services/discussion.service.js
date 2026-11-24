import { apiClient } from "../lib/apiClient";

export const discussionService = {
  async listByCourse(params) {
    const response = await apiClient.get("/discussions", { params });
    return {
      discussions: response.data.data.discussions,
      meta: response.data.meta
    };
  },

  async create(payload) {
    const response = await apiClient.post("/discussions", payload);
    return response.data.data.discussion;
  },

  async reply({ discussionId, body }) {
    const response = await apiClient.post(`/discussions/${discussionId}/replies`, { body });
    return response.data.data.discussion;
  }
};
