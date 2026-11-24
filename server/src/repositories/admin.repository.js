import { Course } from "../models/course.model.js";
import { Order } from "../models/order.model.js";
import { User } from "../models/user.model.js";

export class AdminRepository {
  findUsers(filters = {}, options = {}) {
    const { page = 1, limit = 20, sort = "-createdAt" } = options;

    return User.find(filters)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countUsers(filters = {}) {
    return User.countDocuments(filters);
  }

  updateUser(id, payload) {
    return User.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  }

  findCourses(filters = {}, options = {}) {
    const { page = 1, limit = 20, sort = "-createdAt" } = options;

    return Course.find(filters)
      .populate("category instructor", "name slug email")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countCourses(filters = {}) {
    return Course.countDocuments(filters);
  }

  findOrders(options = {}) {
    const { page = 1, limit = 20, sort = "-createdAt" } = options;

    return Order.find()
      .populate("student", "name email")
      .populate("items.course", "title slug")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
  }

  findCourseById(id) {
    return Course.findById(id).populate("category instructor", "name slug email");
  }

  saveCourse(course) {
    return course.save();
  }
}

export const adminRepository = new AdminRepository();
