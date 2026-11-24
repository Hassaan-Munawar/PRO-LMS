import { notificationRepository } from "../repositories/notification.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { emitToUser } from "../config/socket.js";
import { ApiError } from "../utils/apiError.js";

export class NotificationService {
  async create(payload) {
    const recipient = await userRepository.findById(payload.recipient);

    if (!recipient) {
      throw ApiError.notFound("Notification recipient not found");
    }

    const notification = await notificationRepository.create(payload);

    try {
      emitToUser(payload.recipient, "notification:new", notification);
    } catch (e) {
      // Non-blocking socket broadcast
    }

    return notification;
  }

  async listForUser(user, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 20), 50);
    const unreadOnly = query.unreadOnly === true;
    const [notifications, total] = await Promise.all([
      notificationRepository.findByRecipient(user.id, { page, limit, unreadOnly }),
      notificationRepository.countByRecipient(user.id, unreadOnly)
    ]);

    return {
      notifications,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async markAsRead(user, notificationId) {
    const notification = await notificationRepository.markAsRead(notificationId, user.id);

    if (!notification) {
      throw ApiError.notFound("Notification not found");
    }

    return notification;
  }

  async markAllAsRead(user) {
    return notificationRepository.markAllAsRead(user.id);
  }
}

export const notificationService = new NotificationService();
