import { messageRepository } from "../repositories/message.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { Enrollment } from "../models/enrollment.model.js";
import { User } from "../models/user.model.js";
import { emitToConversation, emitToUser } from "../config/socket.js";
import { ApiError } from "../utils/apiError.js";

function isParticipant(conversation, userId) {
  return conversation.participants.some((participant) => {
    const id = participant._id || participant.id || participant;
    return String(id) === String(userId);
  });
}

async function getEnrolledInstructorCoursesMap(studentId) {
  const enrollments = await Enrollment.find({
    student: studentId,
    status: { $in: ["active", "completed"] }
  }).populate("course", "title instructor");

  const instructorCourses = new Map();

  for (const enrollment of enrollments) {
    const course = enrollment.course;
    const instructorId = course?.instructor?._id || course?.instructor?.id || course?.instructor;
    if (!instructorId) continue;
    const key = String(instructorId);
    const titles = instructorCourses.get(key) || [];
    if (course.title && !titles.includes(course.title)) {
      titles.push(course.title);
    }
    instructorCourses.set(key, titles);
  }

  return instructorCourses;
}

export class MessageService {
  async listContacts(user, search = "") {
    if (user.role === "instructor") {
      return [];
    }

    const filter = {
      _id: { $ne: user.id },
      isActive: true
    };

    let instructorCoursesMap = null;
    if (user.role === "student") {
      instructorCoursesMap = await getEnrolledInstructorCoursesMap(user.id);
      const allowedInstructorIds = Array.from(instructorCoursesMap.keys());
      if (allowedInstructorIds.length === 0) {
        return [];
      }
      filter._id = { $in: allowedInstructorIds };
    }

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } }
      ];
    }

    const users = await User.find(filter).select("name email avatar role").sort("name").limit(30);

    if (!instructorCoursesMap) {
      return users;
    }

    return users.map((u) => ({
      ...u.toJSON(),
      courses: instructorCoursesMap.get(String(u._id)) || []
    }));
  }

  async createConversation(user, payload) {
    if (user.role === "instructor") {
      throw ApiError.forbidden(
        "Instructors cannot start new conversations. You can chat with enrolled students who message you."
      );
    }

    const participantIds = [...new Set([user.id, ...payload.participantIds].map(String))];

    if (participantIds.length < 2) {
      throw ApiError.badRequest("Conversation requires at least two participants");
    }

    if (user.role === "student") {
      const otherIds = participantIds.filter((id) => id !== String(user.id));
      if (otherIds.length !== 1) {
        throw ApiError.forbidden("Students can only start direct conversations with their course instructor");
      }

      const instructorCoursesMap = await getEnrolledInstructorCoursesMap(user.id);
      if (!instructorCoursesMap.has(otherIds[0])) {
        throw ApiError.forbidden(
          "You can only start conversations with instructors of courses you are enrolled in"
        );
      }
    }

    const users = await Promise.all(participantIds.map((participantId) => userRepository.findById(participantId)));

    if (users.some((participant) => !participant)) {
      throw ApiError.badRequest("One or more participants do not exist");
    }

    const type = payload.type || "direct";
    if (type === "direct" && participantIds.length === 2) {
      const existing = await messageRepository.findDirectConversation(participantIds);
      if (existing) {
        return existing;
      }
    }

    return messageRepository.createConversation({
      participants: participantIds,
      course: payload.course || null,
      type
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
        const pId = (p._id || p.id || p).toString();
        if (pId !== String(user.id)) {
          emitToUser(pId, "message:notification", {
            conversationId: conversation.id,
            senderName: message.sender?.name || user.name || "Member",
            message
          });
        }
      });
    } catch {
      // Non-blocking socket broadcast
    }

    return message;
  }
}

export const messageService = new MessageService();
