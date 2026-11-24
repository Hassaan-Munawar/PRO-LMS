import { couponService } from "../services/coupon.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function validateCoupon(req, res) {
  const result = await couponService.validateForCart(req.body.code, req.body.cart || { items: [], subtotal: 0 });
  sendSuccess(res, { message: "Coupon applied successfully", data: result });
}

export async function applyCoupon(req, res) {
  const cart = await couponService.applyToCart(req.user, req.body.code);
  sendSuccess(res, { message: "Coupon applied to cart", data: cart });
}

export async function removeCoupon(req, res) {
  const cart = await couponService.removeFromCart(req.user);
  sendSuccess(res, { message: "Coupon removed from cart", data: cart });
}

export async function listCoupons(req, res) {
  const result = await couponService.listCoupons(req.query);
  sendSuccess(res, { message: "Coupons retrieved", data: result.coupons, meta: result.meta });
}

export async function createCoupon(req, res) {
  const coupon = await couponService.createCoupon(req.body, req.user);
  sendCreated(res, { message: "Coupon created successfully", data: coupon });
}

export async function updateCoupon(req, res) {
  const coupon = await couponService.updateCoupon(req.params.couponId, req.body);
  sendSuccess(res, { message: "Coupon updated successfully", data: coupon });
}

export async function deleteCoupon(req, res) {
  const result = await couponService.deleteCoupon(req.params.couponId);
  sendSuccess(res, { message: "Coupon deleted successfully", data: result });
}
