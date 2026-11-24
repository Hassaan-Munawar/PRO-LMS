import { Router } from "express";
import { createReview, listCourseReviews } from "../controllers/review.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createReviewSchema, listCourseReviewsSchema } from "../validators/review.validator.js";

export const reviewRouter = Router();

reviewRouter.get("/", validate(listCourseReviewsSchema), asyncHandler(listCourseReviews));
reviewRouter.post(
  "/",
  authenticate,
  authorize("student", "admin"),
  validate(createReviewSchema),
  asyncHandler(createReview)
);
