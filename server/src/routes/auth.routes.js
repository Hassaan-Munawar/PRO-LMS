import { Router } from "express";
import {
  forgotPassword,
  login,
  logout,
  refresh,
  register,
  resetPassword,
  verifyEmail
} from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
  verifyEmailSchema
} from "../validators/auth.validator.js";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), asyncHandler(register));
authRouter.post("/login", validate(loginSchema), asyncHandler(login));
authRouter.post("/refresh", validate(tokenSchema), asyncHandler(refresh));
authRouter.post("/logout", validate(tokenSchema), asyncHandler(logout));
authRouter.post("/verify-email", validate(verifyEmailSchema), asyncHandler(verifyEmail));
authRouter.post("/forgot-password", validate(forgotPasswordSchema), asyncHandler(forgotPassword));
authRouter.post("/reset-password", validate(resetPasswordSchema), asyncHandler(resetPassword));
