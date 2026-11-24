import { courseRepository } from "../repositories/course.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { quizRepository } from "../repositories/quiz.repository.js";
import { ApiError } from "../utils/apiError.js";

function ownsCourse(course, user) {
  return user.role === "admin" || course.instructor.id === user.id;
}

function publicQuiz(quiz) {
  const quizObject = quiz.toObject();

  quizObject.questions = quizObject.questions.map((question) => ({
    ...question,
    options: question.options.map(({ isCorrect, ...option }) => option)
  }));

  return quizObject;
}

export class QuizService {
  async createQuiz(user, payload) {
    const course = await courseRepository.findById(payload.course);

    if (!course) {
      throw ApiError.notFound("Course not found");
    }

    if (!ownsCourse(course, user)) {
      throw ApiError.forbidden("Only the course instructor or an admin can create quizzes");
    }

    return quizRepository.create({
      ...payload,
      createdBy: user.id
    });
  }

  async listCourseQuizzes(user, courseId) {
    const enrollment = await enrollmentRepository.findByStudentAndCourse(user.id, courseId);

    if (!enrollment && user.role === "student") {
      throw ApiError.forbidden("You must be enrolled in this course to view quizzes");
    }

    return quizRepository.findPublishedForCourse(courseId);
  }

  async getQuizForLearner(user, quizId) {
    const quiz = await quizRepository.findById(quizId);

    if (!quiz || !quiz.isPublished) {
      throw ApiError.notFound("Quiz not found");
    }

    const enrollment = await enrollmentRepository.findByStudentAndCourse(user.id, quiz.course.id);

    if (!enrollment && user.role === "student") {
      throw ApiError.forbidden("You must be enrolled in this course to take this quiz");
    }

    return publicQuiz(quiz);
  }

  async submitQuiz(user, quizId, answers) {
    const quiz = await quizRepository.findById(quizId);

    if (!quiz || !quiz.isPublished) {
      throw ApiError.notFound("Quiz not found");
    }

    const enrollment = await enrollmentRepository.findByStudentAndCourse(user.id, quiz.course.id);

    if (!enrollment && user.role === "student") {
      throw ApiError.forbidden("You must be enrolled in this course to submit this quiz");
    }

    const answersByQuestion = new Map(answers.map((answer) => [answer.questionId, answer.optionIds]));
    let earnedPoints = 0;
    const totalPoints = quiz.questions.reduce((sum, question) => sum + question.points, 0);

    const results = quiz.questions.map((question) => {
      const selected = new Set(answersByQuestion.get(question.id) || []);
      const correct = new Set(question.options.filter((option) => option.isCorrect).map((option) => option.id));
      const isCorrect = selected.size === correct.size && [...selected].every((optionId) => correct.has(optionId));

      if (isCorrect) {
        earnedPoints += question.points;
      }

      return {
        questionId: question.id,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        pointsPossible: question.points,
        explanation: question.explanation
      };
    });

    const scorePercent = totalPoints === 0 ? 0 : Math.round((earnedPoints / totalPoints) * 100);

    return {
      scorePercent,
      earnedPoints,
      totalPoints,
      passed: scorePercent >= quiz.passingScorePercent,
      results
    };
  }
}

export const quizService = new QuizService();
