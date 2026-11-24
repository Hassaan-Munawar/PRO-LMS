import { Router } from "express";
import { addWishlistItem, listWishlist, removeWishlistItem } from "../controllers/wishlist.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  addWishlistItemSchema,
  listWishlistSchema,
  removeWishlistItemSchema
} from "../validators/wishlist.validator.js";

export const wishlistRouter = Router();

wishlistRouter.use(authenticate, authorize("student", "admin"));
wishlistRouter.get("/", validate(listWishlistSchema), asyncHandler(listWishlist));
wishlistRouter.post("/", validate(addWishlistItemSchema), asyncHandler(addWishlistItem));
wishlistRouter.delete("/:courseId", validate(removeWishlistItemSchema), asyncHandler(removeWishlistItem));
