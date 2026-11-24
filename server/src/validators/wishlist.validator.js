import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

export const listWishlistSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional()
  }),
  params: emptyParams
});

export const addWishlistItemSchema = z.object({
  body: z.object({
    courseId: objectId
  }),
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const removeWishlistItemSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: z.object({
    courseId: objectId
  })
});
