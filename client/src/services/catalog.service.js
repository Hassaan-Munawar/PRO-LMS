import { apiClient } from "../lib/apiClient";

export const catalogService = {
  async listCategories() {
    const response = await apiClient.get("/catalog/categories");
    return response.data.data.categories;
  },

  async listCourses(params = {}) {
    const response = await apiClient.get("/catalog/courses", { params });
    return {
      courses: response.data.data.courses,
      meta: response.data.meta
    };
  },

  async listMyCourses(params = {}) {
    const response = await apiClient.get("/catalog/my-courses", { params });
    return {
      courses: response.data.data.courses,
      meta: response.data.meta
    };
  },

  async getCourse(slug) {
    const response = await apiClient.get(`/catalog/courses/${slug}`);
    return response.data.data.course;
  },

  async createCourse(payload) {
    const response = await apiClient.post("/catalog/courses", payload);
    return response.data.data.course;
  },

  async updateCourse(courseId, payload) {
    const response = await apiClient.patch(`/catalog/courses/${courseId}`, payload);
    return response.data.data.course;
  }
};
