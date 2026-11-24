import { Router } from "express";
import {
  createAssignment,
  listCourseAssignments,
  listInstructorAssignments
} from "../controllers/assignment.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createAssignmentSchema,
  listCourseAssignmentsSchema,
  listInstructorAssignmentsSchema
} from "../validators/assignment.validator.js";

export const assignmentRouter = Router();

assignmentRouter.use(authenticate);
assignmentRouter.get(
  "/course",
  authorize("student", "admin"),
  validate(listCourseAssignmentsSchema),
  asyncHandler(listCourseAssignments)
);
assignmentRouter.get(
  "/instructor",
  authorize("instructor", "admin"),
  validate(listInstructorAssignmentsSchema),
  asyncHandler(listInstructorAssignments)
);
assignmentRouter.post(
  "/",
  authorize("instructor", "admin"),
  validate(createAssignmentSchema),
  asyncHandler(createAssignment)
);
