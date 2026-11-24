import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();

export const createNotificationSchema = z.object({
  body: z.object({
    recipient: objectId,
    actor: objectId.optional(),
    type: z.enum(["system", "course", "enrollment", "certificate", "quiz", "message", "order"]).optional(),
    title: z.string().trim().min(2).max(160),
    body: z.string().trim().min(2).max(1000),
    actionUrl: z.string().trim().max(500).optional(),
    metadata: z.record(z.unknown()).optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const listNotificationsSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    unreadOnly: z.coerce.boolean().optional()
  }),
  params: z.object({}).passthrough()
});

export const notificationIdSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: z.object({
    notificationId: objectId
  })
});
