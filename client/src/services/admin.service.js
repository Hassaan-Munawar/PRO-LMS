import { apiClient } from "../lib/apiClient";

export const adminService = {
  async listUsers(params = {}) {
    const response = await apiClient.get("/admin/users", { params });
    return {
      users: response.data.data.users,
      meta: response.data.meta
    };
  },

  async updateUser(userId, data) {
    const response = await apiClient.patch(`/admin/users/${userId}`, data);
    return response.data.data.user;
  },

  async listCourses(params = {}) {
    const response = await apiClient.get("/admin/courses", { params });
    return {
      courses: response.data.data.courses,
      meta: response.data.meta
    };
  },

  async updateCourseStatus(courseId, status) {
    const response = await apiClient.patch(`/admin/courses/${courseId}/status`, { status });
    return response.data.data.course;
  },

  async listOrders(params = {}) {
    const response = await apiClient.get("/admin/orders", { params });
    return {
      orders: response.data.data.orders,
      meta: response.data.meta
    };
  },

  async listCoupons(params = {}) {
    const response = await apiClient.get("/coupons", { params });
    return {
      coupons: response.data.data,
      meta: response.data.meta
    };
  },

  async createCoupon(data) {
    const response = await apiClient.post("/coupons", data);
    return response.data.data;
  },

  async deleteCoupon(couponId) {
    const response = await apiClient.delete(`/coupons/${couponId}`);
    return response.data.data;
  },

  async createCategory(data) {
    const response = await apiClient.post("/catalog/categories", data);
    return response.data.data.category;
  },

  async updateCategory(categoryId, data) {
    const response = await apiClient.patch(`/catalog/categories/${categoryId}`, data);
    return response.data.data.category;
  },

  async deleteCategory(categoryId) {
    const response = await apiClient.delete(`/catalog/categories/${categoryId}`);
    return response.data.data;
  },

  async getPlatformReport() {
    const response = await apiClient.get("/reports/platform");
    return response.data.data;
  },

  async exportReport(type = "revenue") {
    const response = await apiClient.get(`/reports/export/${type}`, {
      responseType: "blob"
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `prolms-${type}-report.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
};
