import { Router } from "express";
import {
  createConversation,
  listContacts,
  listConversations,
  listMessages,
  sendMessage
} from "../controllers/message.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  conversationMessagesSchema,
  createConversationSchema,
  listConversationsSchema,
  sendMessageSchema
} from "../validators/message.validator.js";

export const messageRouter = Router();

messageRouter.use(authenticate);
messageRouter.get("/contacts", asyncHandler(listContacts));
messageRouter.get("/conversations", validate(listConversationsSchema), asyncHandler(listConversations));
messageRouter.post("/conversations", validate(createConversationSchema), asyncHandler(createConversation));
messageRouter.get(
  "/conversations/:conversationId",
  validate(conversationMessagesSchema),
  asyncHandler(listMessages)
);
messageRouter.post(
  "/conversations/:conversationId",
  validate(sendMessageSchema),
  asyncHandler(sendMessage)
);
