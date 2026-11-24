import { apiClient } from "../lib/apiClient";

export const learningService = {
  async listEnrollments(params = {}) {
    const response = await apiClient.get("/enrollments/me", { params });
    return {
      enrollments: response.data.data.enrollments,
      meta: response.data.meta
    };
  },

  async completeLesson(enrollmentId, lessonId) {
    const response = await apiClient.patch(`/enrollments/${enrollmentId}/complete-lesson`, { lessonId });
    return response.data.data.enrollment;
  },

  async listCertificates(params = {}) {
    const response = await apiClient.get("/certificates/me", { params });
    return {
      certificates: response.data.data.certificates,
      meta: response.data.meta
    };
  },

  async issueCertificate(enrollmentId) {
    const response = await apiClient.post("/certificates", { enrollmentId });
    return response.data.data.certificate;
  },

  async verifyCertificate(certificateNumber) {
    const response = await apiClient.get(`/certificates/verify/${encodeURIComponent(certificateNumber)}`);
    return response.data.data.certificate;
  }
};
