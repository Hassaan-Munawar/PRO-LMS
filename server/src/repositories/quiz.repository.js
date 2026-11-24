import { Quiz } from "../models/quiz.model.js";

export class QuizRepository {
  create(payload) {
    return Quiz.create(payload);
  }

  findById(id) {
    return Quiz.findById(id).populate("course", "title slug instructor status");
  }

  findPublishedForCourse(courseId) {
    return Quiz.find({ course: courseId, isPublished: true }).select("-questions.options.isCorrect").sort("createdAt");
  }

  findInstructorQuizzes(instructorId, options = {}) {
    const { page = 1, limit = 20 } = options;

    return Quiz.find({ createdBy: instructorId })
      .populate("course", "title slug")
      .sort("-updatedAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  save(quiz) {
    return quiz.save();
  }
}

export const quizRepository = new QuizRepository();
