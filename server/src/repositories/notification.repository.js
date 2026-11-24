import { Notification } from "../models/notification.model.js";

export class NotificationRepository {
  create(payload) {
    return Notification.create(payload);
  }

  findByRecipient(recipientId, options = {}) {
    const { page = 1, limit = 20, unreadOnly = false } = options;
    const query = { recipient: recipientId };

    if (unreadOnly) {
      query.readAt = null;
    }

    return Notification.find(query)
      .populate("actor", "name avatar")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByRecipient(recipientId, unreadOnly = false) {
    const query = { recipient: recipientId };

    if (unreadOnly) {
      query.readAt = null;
    }

    return Notification.countDocuments(query);
  }

  markAsRead(id, recipientId) {
    return Notification.findOneAndUpdate(
      { _id: id, recipient: recipientId },
      { readAt: new Date() },
      { new: true }
    );
  }

  markAllAsRead(recipientId) {
    return Notification.updateMany({ recipient: recipientId, readAt: null }, { readAt: new Date() });
  }
}

export const notificationRepository = new NotificationRepository();
