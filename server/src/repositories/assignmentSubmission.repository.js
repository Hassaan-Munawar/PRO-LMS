import { AssignmentSubmission } from "../models/assignmentSubmission.model.js";

export class AssignmentSubmissionRepository {
  create(payload) {
    return AssignmentSubmission.create(payload);
  }

  findByAssignmentAndStudent(assignmentId, studentId) {
    return AssignmentSubmission.findOne({ assignment: assignmentId, student: studentId }).populate("assignment");
  }

  findByStudent(studentId) {
    return AssignmentSubmission.find({ student: studentId })
      .populate("assignment", "title course maxScore instructions")
      .sort("-submittedAt");
  }

  findById(id) {
    return AssignmentSubmission.findById(id).populate("assignment student", "title course maxScore name email avatar");
  }

  findByAssignment(assignmentId, options = {}) {
    const { page = 1, limit = 20 } = options;

    return AssignmentSubmission.find({ assignment: assignmentId })
      .populate("student", "name email avatar")
      .sort("-submittedAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByAssignment(assignmentId) {
    return AssignmentSubmission.countDocuments({ assignment: assignmentId });
  }

  save(submission) {
    return submission.save();
  }
}

export const assignmentSubmissionRepository = new AssignmentSubmissionRepository();
