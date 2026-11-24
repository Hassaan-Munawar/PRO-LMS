import { Enrollment } from "../models/enrollment.model.js";

export class EnrollmentRepository {
  create(payload) {
    return Enrollment.create(payload);
  }

  findByStudentAndCourse(studentId, courseId) {
    return Enrollment.findOne({ student: studentId, course: courseId });
  }

  findByIdForStudent(id, studentId) {
    return Enrollment.findOne({ _id: id, student: studentId }).populate("course");
  }

  findStudentEnrollments(studentId, options = {}) {
    const { page = 1, limit = 12, status } = options;
    const query = { student: studentId };

    if (status) {
      query.status = status;
    }

    return Enrollment.find(query)
      .populate("course", "title slug subtitle thumbnail instructor level ratingAverage enrollmentCount sections")
      .sort("-updatedAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countStudentEnrollments(studentId, status) {
    const query = { student: studentId };

    if (status) {
      query.status = status;
    }

    return Enrollment.countDocuments(query);
  }

  save(enrollment) {
    return enrollment.save();
  }
}

export const enrollmentRepository = new EnrollmentRepository();
