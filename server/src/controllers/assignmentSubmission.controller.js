import { assignmentSubmissionService } from "../services/assignmentSubmission.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function submitAssignment(req, res) {
  const submission = await assignmentSubmissionService.submit(req.user, req.validated.body);

  return sendCreated(res, {
    message: "Assignment submitted successfully",
    data: { submission }
  });
}

export async function listAssignmentSubmissions(req, res) {
  const result = await assignmentSubmissionService.listForAssignment(
    req.user,
    req.validated.query.assignmentId,
    req.validated.query
  );

  return sendSuccess(res, {
    message: "Assignment submissions retrieved successfully",
    data: { submissions: result.submissions },
    meta: result.meta
  });
}

export async function gradeAssignmentSubmission(req, res) {
  const submission = await assignmentSubmissionService.grade(
    req.user,
    req.validated.params.submissionId,
    req.validated.body
  );

  return sendSuccess(res, {
    message: "Assignment submission graded successfully",
    data: { submission }
  });
}

export async function getMySubmissions(req, res) {
  const result = await assignmentSubmissionService.listForStudent(req.user);

  return sendSuccess(res, {
    message: "Student submissions retrieved successfully",
    data: result
  });
}

export async function getMySubmissionForAssignment(req, res) {
  const result = await assignmentSubmissionService.getMySubmission(
    req.user,
    req.validated.params.assignmentId
  );

  return sendSuccess(res, {
    message: "Submission retrieved successfully",
    data: result
  });
}
