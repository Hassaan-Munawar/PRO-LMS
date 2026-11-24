import { analyticsRepository } from "../repositories/analytics.repository.js";

function dateMatch(startDate, endDate) {
  const match = {};

  if (startDate || endDate) {
    match.createdAt = {};
  }

  if (startDate) {
    match.createdAt.$gte = new Date(startDate);
  }

  if (endDate) {
    match.createdAt.$lte = new Date(endDate);
  }

  return match;
}

export class AnalyticsService {
  track(user, payload, req) {
    return analyticsRepository.createEvent({
      user: user?.id || null,
      course: payload.course || null,
      type: payload.type,
      metadata: payload.metadata || {},
      ipAddress: req.ip,
      userAgent: req.get("user-agent") || ""
    });
  }

  async platformSummary(query) {
    const match = dateMatch(query.startDate, query.endDate);
    const [users, instructors, students, courses, publishedCourses, enrollments, revenue, eventCounts] =
      await Promise.all([
        analyticsRepository.countUsers(),
        analyticsRepository.countUsers({ role: "instructor" }),
        analyticsRepository.countUsers({ role: "student" }),
        analyticsRepository.countCourses(),
        analyticsRepository.countCourses({ status: "published" }),
        analyticsRepository.countEnrollments(),
        analyticsRepository.revenueSummary(match),
        analyticsRepository.eventCountsByType(match)
      ]);

    return {
      users,
      instructors,
      students,
      courses,
      publishedCourses,
      enrollments,
      revenue,
      eventCounts
    };
  }
}

export const analyticsService = new AnalyticsService();
