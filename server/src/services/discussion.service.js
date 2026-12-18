import { courseRepository } from "../repositories/course.repository.js";
import { discussionRepository } from "../repositories/discussion.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { emitToCourse } from "../config/socket.js";
import { notificationService } from "./notification.service.js";
import { ApiError } from "../utils/apiError.js";

function isCourseInstructor(course, user) {
  const instructorId = course?.instructor?._id || course?.instructor?.id || course?.instructor;
  return Boolean(instructorId && String(instructorId) === String(user.id));
}

async function canAccessCourse(user, courseId) {
  if (user.role === "admin") {
    return true;
  }

  const course = await courseRepository.findById(courseId);

  if (!course) {
    throw ApiError.notFound("Course not found");
  }

  if (user.role === "instructor" && isCourseInstructor(course, user)) {
    return true;
  }

  const enrollment = await enrollmentRepository.findByStudentAndCourse(user.id, courseId);
  return Boolean(enrollment);
}

export class DiscussionService {
  async createDiscussion(user, payload) {
    if (!(await canAccessCourse(user, payload.courseId))) {
      throw ApiError.forbidden("You must be enrolled in this course to start a discussion");
    }

    const discussion = await discussionRepository.create({
      course: payload.courseId,
      lessonId: payload.lessonId || null,
      author: user.id,
      title: payload.title,
      body: payload.body
    });

    try {
      emitToCourse(payload.courseId, "discussion:new", {
        courseId: payload.courseId,
        discussion
      });
    } catch {
      // Non-blocking socket broadcast
    }

    return discussion;
  }

  async listCourseDiscussions(user, query) {
    if (!(await canAccessCourse(user, query.courseId))) {
      throw ApiError.forbidden("You must be enrolled in this course to view discussions");
    }

    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 50), 50);
    const [discussions, total] = await Promise.all([
      discussionRepository.findByCourse(query.courseId, { page, limit, search: query.search }),
      discussionRepository.countByCourse(query.courseId, query.search)
    ]);

    return {
      discussions,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async reply(user, discussionId, payload) {
    const discussion = await discussionRepository.findById(discussionId);

    if (!discussion) {
      throw ApiError.notFound("Discussion not found");
    }

    if (discussion.isLocked) {
      throw ApiError.badRequest("Discussion is locked");
    }

    if (!(await canAccessCourse(user, discussion.course.toString()))) {
      throw ApiError.forbidden("You must be enrolled in this course to reply");
    }

    discussion.replies.push({
      author: user.id,
      body: payload.body
    });
    discussion.lastActivityAt = new Date();

    const saved = await discussionRepository.save(discussion);

    try {
      const courseId = discussion.course.toString();
      emitToCourse(courseId, "discussion:reply", {
        courseId,
        discussionId: discussion.id
      });

      const authorId = (discussion.author?._id || discussion.author)?.toString();
      if (authorId && authorId !== String(user.id)) {
        await notificationService.create({
          recipient: authorId,
          actor: user.id,
          type: "course",
          title: "New Reply to Your Thread",
          body: `${user.name || "Someone"} replied to "${discussion.title}".`,
          actionUrl: "/discussions"
        });
      }
    } catch {
      // Non-blocking socket broadcast
    }

    return saved;
  }

  async moderate(user, discussionId, payload) {
    const discussion = await discussionRepository.findById(discussionId);

    if (!discussion) {
      throw ApiError.notFound("Discussion not found");
    }

    const course = await courseRepository.findById(discussion.course);
    const canModerate = user.role === "admin" || (user.role === "instructor" && isCourseInstructor(course, user));

    if (!canModerate) {
      throw ApiError.forbidden("Only the course instructor or an admin can moderate discussions");
    }

    if (typeof payload.isPinned === "boolean") {
      discussion.isPinned = payload.isPinned;
    }

    if (typeof payload.isLocked === "boolean") {
      discussion.isLocked = payload.isLocked;
    }

    return discussionRepository.save(discussion);
  }
}

export const discussionService = new DiscussionService();
