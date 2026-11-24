import { apiClient } from "../lib/apiClient";

export const reviewService = {
  async listByCourse(courseId, params = {}) {
    const response = await apiClient.get("/reviews", { params: { courseId, ...params } });
    return { reviews: response.data.data.reviews, meta: response.data.meta };
  },

  async save(payload) {
    const response = await apiClient.post("/reviews", payload);
    return response.data.data.review;
  }
};
