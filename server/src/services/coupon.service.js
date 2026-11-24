import { couponRepository } from "../repositories/coupon.repository.js";
import { cartRepository } from "../repositories/cart.repository.js";
import { ApiError } from "../utils/apiError.js";

export class CouponService {
  async validateForCart(code, cart) {
    const coupon = await couponRepository.findByCode(code);
    if (!coupon) {
      throw ApiError.notFound("Coupon code is invalid");
    }

    const courseIds = cart.items.map(item => item.course?._id || item.course);
    const check = coupon.isValidFor(cart.subtotal, courseIds);
    if (!check.valid) {
      throw ApiError.badRequest(check.message);
    }

    const discountTotal = coupon.calculateDiscount(cart.subtotal);
    return {
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountAmount: coupon.discountAmount
      },
      discountTotal,
      subtotal: cart.subtotal,
      total: Math.max(0, cart.subtotal - discountTotal)
    };
  }

  async applyToCart(student, code) {
    const cart = await cartRepository.findOrCreateByStudent(student.id);
    if (!cart.items || cart.items.length === 0) {
      throw ApiError.badRequest("Cart is empty");
    }

    const calculation = await this.validateForCart(code, cart);
    cart.couponCode = calculation.coupon.code;
    cart.discountTotal = calculation.discountTotal;
    cart.total = calculation.total;

    await cartRepository.save(cart);
    return cart;
  }

  async removeFromCart(student) {
    const cart = await cartRepository.findOrCreateByStudent(student.id);
    cart.couponCode = "";
    cart.discountTotal = 0;
    cart.total = cart.subtotal;
    await cartRepository.save(cart);
    return cart;
  }

  async listCoupons(query = {}) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 20), 50);
    const filters = {};
    if (typeof query.isActive === "boolean") {
      filters.isActive = query.isActive;
    }

    const [coupons, total] = await Promise.all([
      couponRepository.findAll(filters, { page, limit }),
      couponRepository.count(filters)
    ]);

    return {
      coupons,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1
      }
    };
  }

  async createCoupon(payload, adminUser) {
    const existing = await couponRepository.findByCode(payload.code);
    if (existing) {
      throw ApiError.conflict("A coupon with this code already exists");
    }

    return couponRepository.create({
      ...payload,
      code: payload.code.toUpperCase().trim(),
      createdBy: adminUser.id
    });
  }

  async updateCoupon(couponId, payload) {
    const coupon = await couponRepository.findById(couponId);
    if (!coupon) {
      throw ApiError.notFound("Coupon not found");
    }

    return couponRepository.update(couponId, payload);
  }

  async deleteCoupon(couponId) {
    const coupon = await couponRepository.findById(couponId);
    if (!coupon) {
      throw ApiError.notFound("Coupon not found");
    }

    await couponRepository.delete(couponId);
    return { id: couponId };
  }
}

export const couponService = new CouponService();
