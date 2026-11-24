import { AnalyticsEvent } from "../models/analyticsEvent.model.js";
import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Order } from "../models/order.model.js";
import { User } from "../models/user.model.js";

export class AnalyticsRepository {
  createEvent(payload) {
    return AnalyticsEvent.create(payload);
  }

  countEvents(match = {}) {
    return AnalyticsEvent.countDocuments(match);
  }

  countUsers(match = {}) {
    return User.countDocuments(match);
  }

  countCourses(match = {}) {
    return Course.countDocuments(match);
  }

  countEnrollments(match = {}) {
    return Enrollment.countDocuments(match);
  }

  revenueSummary(match = {}) {
    return Order.aggregate([
      { $match: { status: "paid", ...match } },
      {
        $group: {
          _id: "$currency",
          revenue: { $sum: "$total" },
          orders: { $sum: 1 }
        }
      }
    ]);
  }

  eventCountsByType(match = {}) {
    return AnalyticsEvent.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);
  }
}

export const analyticsRepository = new AnalyticsRepository();
