import { Router } from "express";
import { changePassword, getMe, updateProfile } from "../controllers/profile.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { changePasswordSchema, getMeSchema, updateProfileSchema } from "../validators/profile.validator.js";

export const profileRouter = Router();

profileRouter.use(authenticate);
profileRouter.get("/me", validate(getMeSchema), asyncHandler(getMe));
profileRouter.patch("/me", validate(updateProfileSchema), asyncHandler(updateProfile));
profileRouter.patch("/password", validate(changePasswordSchema), asyncHandler(changePassword));
