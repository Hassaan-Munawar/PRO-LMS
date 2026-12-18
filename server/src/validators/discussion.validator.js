import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

export const createDiscussionSchema = z.object({
  body: z.object({
    courseId: objectId,
    lessonId: objectId.or(z.literal("")).nullable().optional().transform((val) => (val ? val : undefined)),
    title: z.string().trim().min(3).max(180),
    body: z.string().trim().min(2).max(10000)
  }),
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listCourseDiscussionsSchema = z.object({
  body: emptyBody,
  query: z.object({
    courseId: objectId,
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    search: z.string().trim().max(120).optional().transform((val) => (val ? val : undefined))
  }),
  params: emptyParams
});

export const replyDiscussionSchema = z.object({
  body: z.object({
    body: z.string().trim().min(1).max(5000)
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    discussionId: objectId
  })
});

export const moderateDiscussionSchema = z.object({
  body: z.object({
    isPinned: z.boolean().optional(),
    isLocked: z.boolean().optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    discussionId: objectId
  })
});
