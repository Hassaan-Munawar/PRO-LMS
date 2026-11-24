import { courseRepository } from "../repositories/course.repository.js";
import { wishlistRepository } from "../repositories/wishlist.repository.js";
import { ApiError } from "../utils/apiError.js";

export class WishlistService {
  async list(student, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 12), 50);
    const [items, total] = await Promise.all([
      wishlistRepository.findByStudent(student.id, { page, limit }),
      wishlistRepository.countByStudent(student.id)
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async add(student, courseId) {
    const course = await courseRepository.findById(courseId);

    if (!course || course.status !== "published") {
      throw ApiError.notFound("Published course not found");
    }

    const existing = await wishlistRepository.findByStudentAndCourse(student.id, course.id);

    if (existing) {
      return existing;
    }

    return wishlistRepository.create({
      student: student.id,
      course: course.id
    });
  }

  async remove(student, courseId) {
    await wishlistRepository.deleteByStudentAndCourse(student.id, courseId);
  }
}

export const wishlistService = new WishlistService();
