import { apiClient } from "../lib/apiClient";

export const discussionService = {
  async listByCourse(params = {}) {
    const cleanParams = {
      courseId: params.courseId,
      page: params.page || 1,
      limit: params.limit || 50,
      ...(params.search?.trim() ? { search: params.search.trim() } : {})
    };
    const response = await apiClient.get("/discussions", {
      params: cleanParams
    });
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
  },

  async moderate({ discussionId, isPinned, isLocked }) {
    const response = await apiClient.patch(`/discussions/${discussionId}/moderation`, {
      isPinned,
      isLocked
    });
    return response.data.data.discussion;
  }
};
