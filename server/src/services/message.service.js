import { messageRepository } from "../repositories/message.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { emitToConversation, emitToUser } from "../config/socket.js";
import { ApiError } from "../utils/apiError.js";

function isParticipant(conversation, userId) {
  return conversation.participants.some((participant) => participant.id === userId || participant.toString() === userId);
}

export class MessageService {
  async createConversation(user, payload) {
    const participantIds = [...new Set([user.id, ...payload.participantIds])];

    if (participantIds.length < 2) {
      throw ApiError.badRequest("Conversation requires at least two participants");
    }

    const users = await Promise.all(participantIds.map((participantId) => userRepository.findById(participantId)));

    if (users.some((participant) => !participant)) {
      throw ApiError.badRequest("One or more participants do not exist");
    }

    return messageRepository.createConversation({
      participants: participantIds,
      course: payload.course || null,
      type: payload.type || "direct"
    });
  }

  async listConversations(user, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 20), 50);
    const [conversations, total] = await Promise.all([
      messageRepository.findUserConversations(user.id, { page, limit }),
      messageRepository.countUserConversations(user.id)
    ]);

    return {
      conversations,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async listMessages(user, conversationId, query) {
    const conversation = await messageRepository.findConversationById(conversationId);

    if (!conversation) {
      throw ApiError.notFound("Conversation not found");
    }

    if (!isParticipant(conversation, user.id) && user.role !== "admin") {
      throw ApiError.forbidden("You are not a participant in this conversation");
    }

    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 30), 50);
    const [messages, total] = await Promise.all([
      messageRepository.findMessages(conversationId, { page, limit }),
      messageRepository.countMessages(conversationId)
    ]);

    return {
      messages,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async sendMessage(user, conversationId, payload) {
    const conversation = await messageRepository.findConversationById(conversationId);

    if (!conversation) {
      throw ApiError.notFound("Conversation not found");
    }

    if (!isParticipant(conversation, user.id) && user.role !== "admin") {
      throw ApiError.forbidden("You are not a participant in this conversation");
    }

    const message = await messageRepository.createMessage({
      conversation: conversation.id,
      sender: user.id,
      body: payload.body,
      attachments: payload.attachments || [],
      readBy: [{ user: user.id }]
    });

    await messageRepository.updateConversationLastMessage(conversation.id, message.id);

    // Real-time broadcast
    try {
      emitToConversation(conversation.id, "message:new", message);
      conversation.participants.forEach((p) => {
        const pId = p._id || p.id || p.toString();
        if (pId !== user.id) {
          emitToUser(pId, "message:notification", {
            conversationId: conversation.id,
            message
          });
        }
      });
    } catch (e) {
      // Non-blocking socket broadcast
    }

    return message;
  }
}

export const messageService = new MessageService();
