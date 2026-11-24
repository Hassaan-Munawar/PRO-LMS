import { reviewService } from "../services/review.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function listCourseReviews(req, res) {
  const result = await reviewService.listCourseReviews(req.validated.query.courseId, req.validated.query);

  return sendSuccess(res, {
    message: "Reviews retrieved successfully",
    data: { reviews: result.reviews },
    meta: result.meta
  });
}

export async function createReview(req, res) {
  const review = await reviewService.createReview(req.user, req.validated.body);

  return sendCreated(res, {
    message: "Review saved successfully",
    data: { review }
  });
}
