import { Router } from "express";
import { completeLesson, enrollInCourse, listMyEnrollments } from "../controllers/enrollment.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  completeLessonSchema,
  enrollSchema,
  listEnrollmentsSchema
} from "../validators/enrollment.validator.js";

export const enrollmentRouter = Router();

enrollmentRouter.use(authenticate, authorize("student", "admin"));
enrollmentRouter.post("/", validate(enrollSchema), asyncHandler(enrollInCourse));
enrollmentRouter.get("/me", validate(listEnrollmentsSchema), asyncHandler(listMyEnrollments));
enrollmentRouter.patch(
  "/:enrollmentId/complete-lesson",
  validate(completeLessonSchema),
  asyncHandler(completeLesson)
);
