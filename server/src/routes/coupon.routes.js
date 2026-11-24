import { Router } from "express";
import {
  applyCoupon,
  createCoupon,
  deleteCoupon,
  listCoupons,
  removeCoupon,
  updateCoupon,
  validateCoupon
} from "../controllers/coupon.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  couponIdSchema,
  createCouponSchema,
  updateCouponSchema,
  validateCouponSchema
} from "../validators/coupon.validator.js";

export const couponRouter = Router();

couponRouter.use(authenticate);

// Student cart coupon operations
couponRouter.post("/validate", validate(validateCouponSchema), asyncHandler(validateCoupon));
couponRouter.post("/apply", validate(validateCouponSchema), asyncHandler(applyCoupon));
couponRouter.delete("/remove", asyncHandler(removeCoupon));

// Admin coupon management operations
couponRouter.get("/", authorize("admin"), asyncHandler(listCoupons));
couponRouter.post("/", authorize("admin"), validate(createCouponSchema), asyncHandler(createCoupon));
couponRouter.patch("/:couponId", authorize("admin"), validate(updateCouponSchema), asyncHandler(updateCoupon));
couponRouter.delete("/:couponId", authorize("admin"), validate(couponIdSchema), asyncHandler(deleteCoupon));
