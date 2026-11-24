import { courseRepository } from "../repositories/course.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { ApiError } from "../utils/apiError.js";

function countLessons(course) {
  return course.sections.reduce((total, section) => total + section.lessons.length, 0);
}

function hasLesson(course, lessonId) {
  return course.sections.some((section) => section.lessons.some((lesson) => lesson.id === lessonId));
}

export class EnrollmentService {
  async enroll(student, courseId) {
    const course = await courseRepository.findById(courseId);

    if (!course || course.status !== "published") {
      throw ApiError.notFound("Published course not found");
    }

    const existing = await enrollmentRepository.findByStudentAndCourse(student.id, course.id);

    if (existing) {
      throw ApiError.conflict("You are already enrolled in this course");
    }

    return enrollmentRepository.create({
      student: student.id,
      course: course.id
    });
  }

  async listMyEnrollments(student, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 12), 50);
    const [enrollments, total] = await Promise.all([
      enrollmentRepository.findStudentEnrollments(student.id, { page, limit, status: query.status }),
      enrollmentRepository.countStudentEnrollments(student.id, query.status)
    ]);

    return {
      enrollments,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async markLessonComplete(student, enrollmentId, lessonId) {
    const enrollment = await enrollmentRepository.findByIdForStudent(enrollmentId, student.id);

    if (!enrollment) {
      throw ApiError.notFound("Enrollment not found");
    }

    if (enrollment.status !== "active") {
      throw ApiError.badRequest("Only active enrollments can be updated");
    }

    if (!hasLesson(enrollment.course, lessonId)) {
      throw ApiError.badRequest("Lesson does not belong to this course");
    }

    const alreadyCompleted = enrollment.completedLessons.some((entry) => entry.lessonId.toString() === lessonId);

    if (!alreadyCompleted) {
      enrollment.completedLessons.push({ lessonId });
    }

    enrollment.lastAccessedLesson = lessonId;

    const lessonCount = countLessons(enrollment.course);
    enrollment.progressPercent = lessonCount === 0 ? 0 : Math.round((enrollment.completedLessons.length / lessonCount) * 100);

    if (enrollment.progressPercent === 100) {
      enrollment.status = "completed";
      enrollment.completedAt = new Date();
    }

    return enrollmentRepository.save(enrollment);
  }
}

export const enrollmentService = new EnrollmentService();
