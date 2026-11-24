import { Router } from "express";
import { addCartItem, clearCart, getCart, removeCartItem } from "../controllers/cart.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { addCartItemSchema, getCartSchema, removeCartItemSchema } from "../validators/cart.validator.js";

export const cartRouter = Router();

cartRouter.use(authenticate, authorize("student", "admin"));
cartRouter.get("/", validate(getCartSchema), asyncHandler(getCart));
cartRouter.post("/items", validate(addCartItemSchema), asyncHandler(addCartItem));
cartRouter.delete("/items/:courseId", validate(removeCartItemSchema), asyncHandler(removeCartItem));
cartRouter.delete("/", validate(getCartSchema), asyncHandler(clearCart));
