import { Coupon } from "../models/coupon.model.js";

export class CouponRepository {
  create(payload) {
    return Coupon.create(payload);
  }

  findByCode(code) {
    if (!code) return null;
    return Coupon.findOne({ code: code.toUpperCase().trim() });
  }

  findById(id) {
    return Coupon.findById(id).populate("applicableCourses", "title slug price");
  }

  findAll(filters = {}, options = {}) {
    const { page = 1, limit = 20, sort = "-createdAt" } = options;
    return Coupon.find(filters)
      .populate("applicableCourses", "title slug")
      .populate("createdBy", "name email")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
  }

  count(filters = {}) {
    return Coupon.countDocuments(filters);
  }

  update(id, payload) {
    return Coupon.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  }

  delete(id) {
    return Coupon.findByIdAndDelete(id);
  }

  incrementUsage(code) {
    return Coupon.findOneAndUpdate(
      { code: code.toUpperCase().trim() },
      { $inc: { usedCount: 1 } },
      { new: true }
    );
  }
}

export const couponRepository = new CouponRepository();
