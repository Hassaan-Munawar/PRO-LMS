import { WishlistItem } from "../models/wishlist.model.js";

export class WishlistRepository {
  create(payload) {
    return WishlistItem.create(payload);
  }

  findByStudentAndCourse(studentId, courseId) {
    return WishlistItem.findOne({ student: studentId, course: courseId });
  }

  findByStudent(studentId, options = {}) {
    const { page = 1, limit = 12 } = options;

    return WishlistItem.find({ student: studentId })
      .populate("course", "title slug subtitle thumbnail price compareAtPrice currency instructor ratingAverage ratingCount")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByStudent(studentId) {
    return WishlistItem.countDocuments({ student: studentId });
  }

  deleteByStudentAndCourse(studentId, courseId) {
    return WishlistItem.findOneAndDelete({ student: studentId, course: courseId });
  }
}

export const wishlistRepository = new WishlistRepository();
