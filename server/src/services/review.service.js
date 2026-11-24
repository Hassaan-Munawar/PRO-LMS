import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { courseRepository } from "../repositories/course.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { reviewRepository } from "../repositories/review.repository.js";
import { ApiError } from "../utils/apiError.js";

async function updateCourseRating(courseId) {
  const [aggregate] = await reviewRepository.aggregateCourseRating(new mongoose.Types.ObjectId(courseId));

  await Course.findByIdAndUpdate(courseId, {
    ratingAverage: aggregate ? Number(aggregate.ratingAverage.toFixed(1)) : 0,
    ratingCount: aggregate ? aggregate.ratingCount : 0
  });
}

export class ReviewService {
  async listCourseReviews(courseId, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 10), 50);
    const [reviews, total] = await Promise.all([
      reviewRepository.findPublishedByCourse(courseId, { page, limit }),
      reviewRepository.countPublishedByCourse(courseId)
    ]);

    return {
      reviews,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async createReview(student, payload) {
    const course = await courseRepository.findById(payload.courseId);

    if (!course || course.status !== "published") {
      throw ApiError.notFound("Published course not found");
    }

    const enrollment = await enrollmentRepository.findByStudentAndCourse(student.id, course.id);

    if (!enrollment && student.role === "student") {
      throw ApiError.forbidden("You must be enrolled in this course to review it");
    }

    const existing = await reviewRepository.findByCourseAndStudent(course.id, student.id);

    if (existing) {
      existing.rating = payload.rating;
      existing.title = payload.title || "";
      existing.comment = payload.comment || "";
      existing.isPublished = true;
      const review = await reviewRepository.save(existing);
      await updateCourseRating(course.id);
      return review;
    }

    const review = await reviewRepository.create({
      course: course.id,
      student: student.id,
      rating: payload.rating,
      title: payload.title,
      comment: payload.comment
    });

    await updateCourseRating(course.id);
    return review;
  }
}

export const reviewService = new ReviewService();
