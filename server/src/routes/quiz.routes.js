import { Router } from "express";
import { createQuiz, getQuiz, listCourseQuizzes, submitQuiz } from "../controllers/quiz.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createQuizSchema,
  listCourseQuizzesSchema,
  quizIdSchema,
  submitQuizSchema
} from "../validators/quiz.validator.js";

export const quizRouter = Router();

quizRouter.use(authenticate);
quizRouter.post("/", authorize("instructor", "admin"), validate(createQuizSchema), asyncHandler(createQuiz));
quizRouter.get("/", authorize("student", "admin"), validate(listCourseQuizzesSchema), asyncHandler(listCourseQuizzes));
quizRouter.get("/:quizId", authorize("student", "admin"), validate(quizIdSchema), asyncHandler(getQuiz));
quizRouter.post("/:quizId/submissions", authorize("student", "admin"), validate(submitQuizSchema), asyncHandler(submitQuiz));
