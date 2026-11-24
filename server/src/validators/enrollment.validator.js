import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

export const enrollSchema = z.object({
  body: z.object({
    courseId: objectId
  }),
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listEnrollmentsSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    status: z.enum(["active", "completed", "refunded", "suspended"]).optional()
  }),
  params: emptyParams
});

export const completeLessonSchema = z.object({
  body: z.object({
    lessonId: objectId
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    enrollmentId: objectId
  })
});
