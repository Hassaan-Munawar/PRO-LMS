import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();

export const listCourseReviewsSchema = z.object({
  body: emptyBody,
  query: z.object({
    courseId: objectId,
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional()
  }),
  params: z.object({}).passthrough()
});

export const createReviewSchema = z.object({
  body: z.object({
    courseId: objectId,
    rating: z.number().int().min(1).max(5),
    title: z.string().trim().max(120).optional(),
    comment: z.string().trim().max(2000).optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});
