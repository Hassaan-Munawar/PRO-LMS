import { messageService } from "../services/message.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function listContacts(req, res) {
  const contacts = await messageService.listContacts(req.user, req.query.search || "");

  return sendSuccess(res, {
    message: "Contacts retrieved successfully",
    data: { contacts }
  });
}

export async function createConversation(req, res) {
  const conversation = await messageService.createConversation(req.user, req.validated.body);

  return sendCreated(res, {
    message: "Conversation created successfully",
    data: { conversation }
  });
}

export async function listConversations(req, res) {
  const result = await messageService.listConversations(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Conversations retrieved successfully",
    data: { conversations: result.conversations },
    meta: result.meta
  });
}

export async function listMessages(req, res) {
  const result = await messageService.listMessages(req.user, req.validated.params.conversationId, req.validated.query);

  return sendSuccess(res, {
    message: "Messages retrieved successfully",
    data: { messages: result.messages },
    meta: result.meta
  });
}

export async function sendMessage(req, res) {
  const message = await messageService.sendMessage(req.user, req.validated.params.conversationId, req.validated.body);

  return sendCreated(res, {
    message: "Message sent successfully",
    data: { message }
  });
}
