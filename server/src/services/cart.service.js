import { cartRepository } from "../repositories/cart.repository.js";
import { courseRepository } from "../repositories/course.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { couponRepository } from "../repositories/coupon.repository.js";
import { ApiError } from "../utils/apiError.js";

async function recalculate(cart) {
  cart.subtotal = cart.items.reduce((sum, item) => sum + item.price, 0);

  if (cart.couponCode) {
    const coupon = await couponRepository.findByCode(cart.couponCode);
    if (coupon) {
      const courseIds = cart.items.map((item) => item.course?._id || item.course);
      const validity = coupon.isValidFor(cart.subtotal, courseIds);
      if (validity.valid) {
        cart.discountTotal = coupon.calculateDiscount(cart.subtotal);
      } else {
        cart.couponCode = "";
        cart.discountTotal = 0;
      }
    } else {
      cart.couponCode = "";
      cart.discountTotal = 0;
    }
  } else {
    cart.discountTotal = 0;
  }

  cart.total = Math.max(cart.subtotal - cart.discountTotal, 0);
  cart.currency = cart.items[0]?.currency || "USD";
  return cart;
}

export class CartService {
  async getCart(student) {
    const cart = await cartRepository.findOrCreateByStudent(student.id);
    await recalculate(cart);
    return cartRepository.save(cart);
  }

  async addCourse(student, courseId) {
    const course = await courseRepository.findById(courseId);

    if (!course || course.status !== "published") {
      throw ApiError.notFound("Published course not found");
    }

    const enrollment = await enrollmentRepository.findByStudentAndCourse(student.id, course.id);

    if (enrollment) {
      throw ApiError.conflict("You are already enrolled in this course");
    }

    const cart = await cartRepository.findOrCreateByStudent(student.id);
    const alreadyInCart = cart.items.some((item) => item.course.toString() === course.id);

    if (alreadyInCart) {
      await recalculate(cart);
      return cartRepository.save(cart);
    }

    if (cart.items.length > 0 && cart.currency !== course.currency) {
      throw ApiError.badRequest("Cart can only contain courses with the same currency");
    }

    cart.items.push({
      course: course.id,
      title: course.title,
      price: course.price,
      currency: course.currency
    });

    await recalculate(cart);
    return cartRepository.save(cart);
  }

  async removeCourse(student, courseId) {
    const cart = await cartRepository.findOrCreateByStudent(student.id);
    cart.items = cart.items.filter((item) => item.course.toString() !== courseId);
    await recalculate(cart);
    return cartRepository.save(cart);
  }

  async clear(student) {
    return cartRepository.clear(student.id);
  }
}

export const cartService = new CartService();
