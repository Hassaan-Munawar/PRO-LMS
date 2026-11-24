import { Router } from "express";
import {
  createNotification,
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from "../controllers/notification.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createNotificationSchema,
  listNotificationsSchema,
  notificationIdSchema
} from "../validators/notification.validator.js";

export const notificationRouter = Router();

notificationRouter.use(authenticate);
notificationRouter.get("/", validate(listNotificationsSchema), asyncHandler(listMyNotifications));
notificationRouter.patch("/read-all", validate(listNotificationsSchema), asyncHandler(markAllNotificationsRead));
notificationRouter.patch("/:notificationId/read", validate(notificationIdSchema), asyncHandler(markNotificationRead));
notificationRouter.post(
  "/",
  authorize("admin"),
  validate(createNotificationSchema),
  asyncHandler(createNotification)
);
