import { Review } from "../models/review.model.js";

export class ReviewRepository {
  create(payload) {
    return Review.create(payload);
  }

  findByCourseAndStudent(courseId, studentId) {
    return Review.findOne({ course: courseId, student: studentId });
  }

  findPublishedByCourse(courseId, options = {}) {
    const { page = 1, limit = 10 } = options;

    return Review.find({ course: courseId, isPublished: true })
      .populate("student", "name avatar")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countPublishedByCourse(courseId) {
    return Review.countDocuments({ course: courseId, isPublished: true });
  }

  aggregateCourseRating(courseId) {
    return Review.aggregate([
      { $match: { course: courseId, isPublished: true } },
      {
        $group: {
          _id: "$course",
          ratingAverage: { $avg: "$rating" },
          ratingCount: { $sum: 1 }
        }
      }
    ]);
  }

  save(review) {
    return review.save();
  }
}

export const reviewRepository = new ReviewRepository();
