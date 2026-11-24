import { assignmentService } from "../services/assignment.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function createAssignment(req, res) {
  const assignment = await assignmentService.createAssignment(req.user, req.validated.body);

  return sendCreated(res, {
    message: "Assignment created successfully",
    data: { assignment }
  });
}

export async function listCourseAssignments(req, res) {
  const assignments = await assignmentService.listCourseAssignments(req.user, req.validated.query.courseId);

  return sendSuccess(res, {
    message: "Assignments retrieved successfully",
    data: { assignments }
  });
}

export async function listInstructorAssignments(req, res) {
  const result = await assignmentService.listInstructorAssignments(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Instructor assignments retrieved successfully",
    data: { assignments: result.assignments },
    meta: result.meta
  });
}
