import { assignmentRepository } from "../repositories/assignment.repository.js";
import { courseRepository } from "../repositories/course.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { ApiError } from "../utils/apiError.js";

function ownsCourse(course, user) {
  return user.role === "admin" || course.instructor.id === user.id;
}

export class AssignmentService {
  async createAssignment(user, payload) {
    const course = await courseRepository.findById(payload.course);

    if (!course) {
      throw ApiError.notFound("Course not found");
    }

    if (!ownsCourse(course, user)) {
      throw ApiError.forbidden("Only the course instructor or an admin can create assignments");
    }

    return assignmentRepository.create({
      ...payload,
      createdBy: user.id
    });
  }

  async listCourseAssignments(user, courseId) {
    const enrollment = await enrollmentRepository.findByStudentAndCourse(user.id, courseId);

    if (!enrollment && user.role === "student") {
      throw ApiError.forbidden("You must be enrolled in this course to view assignments");
    }

    return assignmentRepository.findPublishedByCourse(courseId);
  }

  async listInstructorAssignments(user, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 20), 50);
    const [assignments, total] = await Promise.all([
      assignmentRepository.findByInstructor(user.id, { page, limit }),
      assignmentRepository.countByInstructor(user.id)
    ]);

    return {
      assignments,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

export const assignmentService = new AssignmentService();
