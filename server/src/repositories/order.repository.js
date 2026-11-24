import { Order } from "../models/order.model.js";

export class OrderRepository {
  create(payload) {
    return Order.create(payload);
  }

  findById(id) {
    return Order.findById(id).populate("items.course", "title slug thumbnail instructor");
  }

  findByStudent(studentId, options = {}) {
    const { page = 1, limit = 12 } = options;

    return Order.find({ student: studentId })
      .populate("items.course", "title slug thumbnail instructor")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByStudent(studentId) {
    return Order.countDocuments({ student: studentId });
  }

  save(order) {
    return order.save();
  }
}

export const orderRepository = new OrderRepository();
