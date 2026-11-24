import { Router } from "express";
import { createCheckout, listMyOrders, payOrder } from "../controllers/checkout.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createCheckoutSchema, listOrdersSchema } from "../validators/checkout.validator.js";

export const checkoutRouter = Router();

checkoutRouter.use(authenticate, authorize("student", "admin"));
checkoutRouter.post("/", validate(createCheckoutSchema), asyncHandler(createCheckout));
checkoutRouter.post("/orders/:orderId/pay", asyncHandler(payOrder));
checkoutRouter.get("/orders", validate(listOrdersSchema), asyncHandler(listMyOrders));
