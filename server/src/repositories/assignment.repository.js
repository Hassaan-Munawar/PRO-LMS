import { Assignment } from "../models/assignment.model.js";

export class AssignmentRepository {
  create(payload) {
    return Assignment.create(payload);
  }

  findById(id) {
    return Assignment.findById(id).populate("course", "title slug instructor status");
  }

  findPublishedByCourse(courseId) {
    return Assignment.find({ course: courseId, isPublished: true }).sort("dueAt createdAt");
  }

  findByInstructor(instructorId, options = {}) {
    const { page = 1, limit = 20 } = options;

    return Assignment.find({ createdBy: instructorId })
      .populate("course", "title slug")
      .sort("-updatedAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByInstructor(instructorId) {
    return Assignment.countDocuments({ createdBy: instructorId });
  }

  save(assignment) {
    return assignment.save();
  }
}

export const assignmentRepository = new AssignmentRepository();
