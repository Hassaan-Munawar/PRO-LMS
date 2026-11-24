import { cartRepository } from "../repositories/cart.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { orderRepository } from "../repositories/order.repository.js";
import { couponRepository } from "../repositories/coupon.repository.js";
import { notificationRepository } from "../repositories/notification.repository.js";
import { emailService } from "./email.service.js";
import { orderReceiptEmailTemplate } from "../templates/email.template.js";
import { userRepository } from "../repositories/user.repository.js";
import { ApiError } from "../utils/apiError.js";

export class CheckoutService {
  async createCheckout(student) {
    const cart = await cartRepository.findOrCreateByStudent(student.id);

    if (cart.items.length === 0) {
      throw ApiError.badRequest("Cart is empty");
    }

    const alreadyEnrolled = await Promise.all(
      cart.items.map((item) => enrollmentRepository.findByStudentAndCourse(student.id, item.course))
    );

    if (alreadyEnrolled.some(Boolean)) {
      throw ApiError.conflict("Cart contains a course you are already enrolled in");
    }

    const order = await orderRepository.create({
      student: student.id,
      items: cart.items.map((item) => ({
        course: item.course,
        title: item.title,
        price: item.price,
        currency: item.currency
      })),
      subtotal: cart.subtotal,
      discountTotal: cart.discountTotal,
      total: cart.total,
      currency: cart.currency,
      couponCode: cart.couponCode || "",
      status: cart.total === 0 ? "paid" : "pending",
      paymentProvider: cart.total === 0 ? "none" : "stripe",
      paidAt: cart.total === 0 ? new Date() : undefined
    });

    if (order.status === "paid") {
      await this.fulfillPaidOrder(order);
      await cartRepository.clear(student.id);

      if (order.couponCode) {
        await couponRepository.incrementUsage(order.couponCode);
      }
    }

    return {
      order,
      checkout: {
        provider: order.paymentProvider,
        status: order.status,
        clientSecret: order.status === "pending" ? `pi_mock_${order.id}_secret` : "",
        redirectUrl: order.status === "paid" ? "/student" : `/orders`
      }
    };
  }

  async payOrder(student, orderId, paymentPayload = {}) {
    const order = await orderRepository.findById(orderId);

    if (!order) {
      throw ApiError.notFound("Order not found");
    }

    if (order.student.toString() !== student.id && student.role !== "admin") {
      throw ApiError.forbidden("You do not own this order");
    }

    if (order.status === "paid") {
      return { order, message: "Order is already paid" };
    }

    order.status = "paid";
    order.paidAt = new Date();
    order.paymentProvider = paymentPayload.provider || "stripe";
    order.paymentDetails = {
      transactionId: paymentPayload.transactionId || `tx_${Date.now()}`,
      brand: paymentPayload.brand || "visa",
      last4: paymentPayload.last4 || "4242"
    };

    await orderRepository.save(order);
    await this.fulfillPaidOrder(order);
    await cartRepository.clear(order.student);

    if (order.couponCode) {
      await couponRepository.incrementUsage(order.couponCode);
    }

    return {
      order,
      message: "Payment processed successfully and courses enrolled"
    };
  }

  async listMyOrders(student, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 12), 50);
    const [orders, total] = await Promise.all([
      orderRepository.findByStudent(student.id, { page, limit }),
      orderRepository.countByStudent(student.id)
    ]);

    return {
      orders,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1
      }
    };
  }

  async fulfillPaidOrder(order) {
    await Promise.all(
      order.items.map(async (item) => {
        const existing = await enrollmentRepository.findByStudentAndCourse(order.student, item.course);

        if (!existing) {
          await enrollmentRepository.create({
            student: order.student,
            course: item.course
          });
        }
      })
    );

    // Create confirmation notification
    try {
      await notificationRepository.create({
        recipient: order.student,
        title: "Enrollment Confirmed",
        message: `Your order #${order.id || order._id} has been processed successfully. You can now access your new courses!`,
        type: "enrollment",
        link: "/student"
      });
    } catch (err) {
      // Non-blocking notification
    }

    // Send receipt email
    try {
      const user = await userRepository.findById(order.student);
      if (user && user.email) {
        await emailService.sendMail({
          to: user.email,
          subject: `PROLMS - Order Receipt #${order.id || order._id}`,
          text: `Hi ${user.name}, your order for ${order.items.length} course(s) has been confirmed. Total: ${order.currency} ${order.total}`,
          html: orderReceiptEmailTemplate({ name: user.name, order })
        });
      }
    } catch (err) {
      // Non-blocking email
    }
  }
}

export const checkoutService = new CheckoutService();
