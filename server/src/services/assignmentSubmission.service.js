import { assignmentRepository } from "../repositories/assignment.repository.js";
import { assignmentSubmissionRepository } from "../repositories/assignmentSubmission.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { notificationService } from "./notification.service.js";
import { ApiError } from "../utils/apiError.js";

function ownsAssignment(assignment, user) {
  return user.role === "admin" || assignment.course.instructor.id === user.id;
}

export class AssignmentSubmissionService {
  async submit(student, payload) {
    const assignment = await assignmentRepository.findById(payload.assignmentId);

    if (!assignment || !assignment.isPublished) {
      throw ApiError.notFound("Published assignment not found");
    }

    const enrollment = await enrollmentRepository.findByStudentAndCourse(student.id, assignment.course.id);

    if (!enrollment && student.role === "student") {
      throw ApiError.forbidden("You must be enrolled in this course to submit this assignment");
    }

    const existing = await assignmentSubmissionRepository.findByAssignmentAndStudent(assignment.id, student.id);

    if (existing && existing.status === "graded") {
      throw ApiError.conflict("A graded submission cannot be replaced");
    }

    if (existing) {
      existing.body = payload.body || "";
      existing.attachments = payload.attachments || [];
      existing.status = "submitted";
      existing.submittedAt = new Date();
      return assignmentSubmissionRepository.save(existing);
    }

    return assignmentSubmissionRepository.create({
      assignment: assignment.id,
      student: student.id,
      body: payload.body,
      attachments: payload.attachments
    });
  }

  async listForAssignment(instructor, assignmentId, query) {
    const assignment = await assignmentRepository.findById(assignmentId);

    if (!assignment) {
      throw ApiError.notFound("Assignment not found");
    }

    if (!ownsAssignment(assignment, instructor)) {
      throw ApiError.forbidden("Only the course instructor or an admin can view submissions");
    }

    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 20), 50);
    const [submissions, total] = await Promise.all([
      assignmentSubmissionRepository.findByAssignment(assignment.id, { page, limit }),
      assignmentSubmissionRepository.countByAssignment(assignment.id)
    ]);

    return {
      submissions,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async listForStudent(student) {
    const submissions = await assignmentSubmissionRepository.findByStudent(student.id);
    return { submissions };
  }

  async getMySubmission(student, assignmentId) {
    const submission = await assignmentSubmissionRepository.findByAssignmentAndStudent(assignmentId, student.id);
    return { submission };
  }

  async grade(instructor, submissionId, payload) {
    const submission = await assignmentSubmissionRepository.findById(submissionId);

    if (!submission) {
      throw ApiError.notFound("Submission not found");
    }

    const assignment = await assignmentRepository.findById(submission.assignment.id);

    if (!ownsAssignment(assignment, instructor)) {
      throw ApiError.forbidden("Only the course instructor or an admin can grade submissions");
    }

    if (payload.score > assignment.maxScore) {
      throw ApiError.badRequest("Score cannot exceed assignment max score");
    }

    submission.score = payload.score;
    submission.feedback = payload.feedback || "";
    submission.status = "graded";
    submission.gradedBy = instructor.id;
    submission.gradedAt = new Date();

    const saved = await assignmentSubmissionRepository.save(submission);

    try {
      await notificationService.create({
        recipient: submission.student._id || submission.student,
        actor: instructor.id,
        type: "course",
        title: "Assignment Graded",
        body: `Your submission for "${assignment.title}" was graded: ${payload.score}/${assignment.maxScore}.`,
        actionUrl: "/activities"
      });
    } catch {
      // Non-blocking notification
    }

    return saved;
  }
}

export const assignmentSubmissionService = new AssignmentSubmissionService();
