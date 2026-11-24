import { notificationService } from "../services/notification.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function createNotification(req, res) {
  const notification = await notificationService.create(req.validated.body);

  return sendCreated(res, {
    message: "Notification created successfully",
    data: { notification }
  });
}

export async function listMyNotifications(req, res) {
  const result = await notificationService.listForUser(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Notifications retrieved successfully",
    data: { notifications: result.notifications },
    meta: result.meta
  });
}

export async function markNotificationRead(req, res) {
  const notification = await notificationService.markAsRead(req.user, req.validated.params.notificationId);

  return sendSuccess(res, {
    message: "Notification marked as read",
    data: { notification }
  });
}

export async function markAllNotificationsRead(req, res) {
  const result = await notificationService.markAllAsRead(req.user);

  return sendSuccess(res, {
    message: "All notifications marked as read",
    data: { modifiedCount: result.modifiedCount }
  });
}
