import { Router } from "express";
import {
  gradeAssignmentSubmission,
  listAssignmentSubmissions,
  submitAssignment
} from "../controllers/assignmentSubmission.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  gradeAssignmentSubmissionSchema,
  listAssignmentSubmissionsSchema,
  submitAssignmentSchema
} from "../validators/assignmentSubmission.validator.js";

export const assignmentSubmissionRouter = Router();

assignmentSubmissionRouter.use(authenticate);
assignmentSubmissionRouter.post("/", authorize("student", "admin"), validate(submitAssignmentSchema), asyncHandler(submitAssignment));
assignmentSubmissionRouter.get(
  "/",
  authorize("instructor", "admin"),
  validate(listAssignmentSubmissionsSchema),
  asyncHandler(listAssignmentSubmissions)
);
assignmentSubmissionRouter.patch(
  "/:submissionId/grade",
  authorize("instructor", "admin"),
  validate(gradeAssignmentSubmissionSchema),
  asyncHandler(gradeAssignmentSubmission)
);
