import { quizService } from "../services/quiz.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function createQuiz(req, res) {
  const quiz = await quizService.createQuiz(req.user, req.validated.body);

  return sendCreated(res, {
    message: "Quiz created successfully",
    data: { quiz }
  });
}

export async function listCourseQuizzes(req, res) {
  const quizzes = await quizService.listCourseQuizzes(req.user, req.validated.query.courseId);

  return sendSuccess(res, {
    message: "Quizzes retrieved successfully",
    data: { quizzes }
  });
}

export async function getQuiz(req, res) {
  const quiz = await quizService.getQuizForLearner(req.user, req.validated.params.quizId);

  return sendSuccess(res, {
    message: "Quiz retrieved successfully",
    data: { quiz }
  });
}

export async function submitQuiz(req, res) {
  const result = await quizService.submitQuiz(req.user, req.validated.params.quizId, req.validated.body.answers);

  return sendSuccess(res, {
    message: "Quiz submitted successfully",
    data: result
  });
}
