import { adminRepository } from "../repositories/admin.repository.js";
import { ApiError } from "../utils/apiError.js";

function pagination(query, defaultLimit = 20) {
  return {
    page: Number(query.page || 1),
    limit: Math.min(Number(query.limit || defaultLimit), 50)
  };
}

export class AdminService {
  async listUsers(query) {
    const { page, limit } = pagination(query);
    const filters = {};

    if (query.role) {
      filters.role = query.role;
    }

    if (query.emailVerified !== undefined) {
      filters.isEmailVerified = query.emailVerified;
    }

    const [users, total] = await Promise.all([
      adminRepository.findUsers(filters, { page, limit }),
      adminRepository.countUsers(filters)
    ]);

    return {
      users,
      meta: { page, limit, total, pages: Math.ceil(total / limit) }
    };
  }

  async updateUser(userId, payload) {
    const user = await adminRepository.updateUser(userId, payload);

    if (!user) {
      throw ApiError.notFound("User not found");
    }

    return user;
  }

  async listCourses(query) {
    const { page, limit } = pagination(query);
    const filters = {};

    if (query.status) {
      filters.status = query.status;
    }

    if (query.level) {
      filters.level = query.level;
    }

    const [courses, total] = await Promise.all([
      adminRepository.findCourses(filters, { page, limit }),
      adminRepository.countCourses(filters)
    ]);

    return {
      courses,
      meta: { page, limit, total, pages: Math.ceil(total / limit) }
    };
  }

  async listOrders(query) {
    const { page, limit } = pagination(query);
    const orders = await adminRepository.findOrders({ page, limit });

    return {
      orders,
      meta: { page, limit }
    };
  }

  async updateCourseStatus(courseId, status) {
    const course = await adminRepository.findCourseById(courseId);
    if (!course) {
      throw ApiError.notFound("Course not found");
    }
    course.status = status;
    if (status === "published" && !course.publishedAt) {
      course.publishedAt = new Date();
    }
    return adminRepository.saveCourse(course);
  }
}

export const adminService = new AdminService();
