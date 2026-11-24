import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";

export class MessageRepository {
  createConversation(payload) {
    return Conversation.create(payload);
  }

  findConversationById(id) {
    return Conversation.findById(id).populate("participants", "name avatar role");
  }

  findUserConversations(userId, options = {}) {
    const { page = 1, limit = 20 } = options;

    return Conversation.find({ participants: userId })
      .populate("participants", "name avatar role")
      .populate("lastMessage")
      .sort("-lastMessageAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countUserConversations(userId) {
    return Conversation.countDocuments({ participants: userId });
  }

  createMessage(payload) {
    return Message.create(payload);
  }

  findMessages(conversationId, options = {}) {
    const { page = 1, limit = 30 } = options;

    return Message.find({ conversation: conversationId })
      .populate("sender", "name avatar role")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countMessages(conversationId) {
    return Message.countDocuments({ conversation: conversationId });
  }

  updateConversationLastMessage(conversationId, messageId) {
    return Conversation.findByIdAndUpdate(
      conversationId,
      { lastMessage: messageId, lastMessageAt: new Date() },
      { new: true }
    );
  }
}

export const messageRepository = new MessageRepository();
