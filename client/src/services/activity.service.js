import { apiClient } from "../lib/apiClient";

export const activityService = {
  async listQuizzes(courseId) {
    const response = await apiClient.get("/quizzes", { params: { courseId } });
    return response.data.data.quizzes;
  },

  async getQuiz(quizId) {
    const response = await apiClient.get(`/quizzes/${quizId}`);
    return response.data.data.quiz;
  },

  async createQuiz(payload) {
    const response = await apiClient.post("/quizzes", payload);
    return response.data.data.quiz;
  },

  async submitQuiz({ quizId, answers }) {
    const response = await apiClient.post(`/quizzes/${quizId}/submissions`, { answers });
    return response.data.data;
  },

  async listAssignments(courseId) {
    const response = await apiClient.get("/assignments/course", { params: { courseId } });
    return response.data.data.assignments;
  },

  async createAssignment(payload) {
    const response = await apiClient.post("/assignments", payload);
    return response.data.data.assignment;
  },

  async submitAssignment(payload) {
    const response = await apiClient.post("/assignment-submissions", payload);
    return response.data.data.submission;
  },

  async listSubmissions(assignmentId) {
    const response = await apiClient.get("/assignment-submissions", { params: { assignmentId } });
    return response.data.data.submissions;
  },

  async gradeSubmission(submissionId, { score, feedback }) {
    const response = await apiClient.patch(`/assignment-submissions/${submissionId}/grade`, { score, feedback });
    return response.data.data.submission;
  },

  async getMySubmissions() {
    const response = await apiClient.get("/assignment-submissions/mine");
    return response.data.data.submissions;
  },

  async getMySubmission(assignmentId) {
    const response = await apiClient.get(`/assignment-submissions/my/${assignmentId}`);
    return response.data.data.submission;
  }
};
