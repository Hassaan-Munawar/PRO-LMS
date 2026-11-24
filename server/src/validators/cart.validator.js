import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();
const emptyQuery = z.object({}).passthrough();

export const getCartSchema = z.object({
  body: emptyBody,
  query: emptyQuery,
  params: emptyParams
});

export const addCartItemSchema = z.object({
  body: z.object({
    courseId: objectId
  }),
  query: emptyQuery,
  params: emptyParams
});

export const removeCartItemSchema = z.object({
  body: emptyBody,
  query: emptyQuery,
  params: z.object({
    courseId: objectId
  })
});
