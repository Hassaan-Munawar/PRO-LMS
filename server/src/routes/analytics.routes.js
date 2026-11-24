import { Router } from "express";
import { platformSummary, trackEvent } from "../controllers/analytics.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { platformSummarySchema, trackEventSchema } from "../validators/analytics.validator.js";

export const analyticsRouter = Router();

analyticsRouter.post("/events", authenticate, validate(trackEventSchema), asyncHandler(trackEvent));
analyticsRouter.get(
  "/summary",
  authenticate,
  authorize("admin"),
  validate(platformSummarySchema),
  asyncHandler(platformSummary)
);
