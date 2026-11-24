import { enrollmentService } from "../services/enrollment.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function enrollInCourse(req, res) {
  const enrollment = await enrollmentService.enroll(req.user, req.validated.body.courseId);

  return sendCreated(res, {
    message: "Enrolled in course successfully",
    data: { enrollment }
  });
}

export async function listMyEnrollments(req, res) {
  const result = await enrollmentService.listMyEnrollments(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Enrollments retrieved successfully",
    data: { enrollments: result.enrollments },
    meta: result.meta
  });
}

export async function completeLesson(req, res) {
  const enrollment = await enrollmentService.markLessonComplete(
    req.user,
    req.validated.params.enrollmentId,
    req.validated.body.lessonId
  );

  return sendSuccess(res, {
    message: "Lesson progress updated successfully",
    data: { enrollment }
  });
}
