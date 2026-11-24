import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

const paginationQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional()
});

const attachmentSchema = z.object({
  url: z.string().trim().url(),
  name: z.string().trim().min(1).max(160),
  type: z.enum(["image", "file", "link"]).optional()
});

export const createConversationSchema = z.object({
  body: z.object({
    participantIds: z.array(objectId).min(1).max(25),
    course: objectId.optional(),
    type: z.enum(["direct", "course-support"]).optional()
  }),
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listConversationsSchema = z.object({
  body: emptyBody,
  query: paginationQuery,
  params: emptyParams
});

export const conversationMessagesSchema = z.object({
  body: emptyBody,
  query: paginationQuery,
  params: z.object({
    conversationId: objectId
  })
});

export const sendMessageSchema = z.object({
  body: z.object({
    body: z.string().trim().min(1).max(5000),
    attachments: z.array(attachmentSchema).max(10).optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    conversationId: objectId
  })
});
