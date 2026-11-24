import { z } from "zod";

const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

export const createCheckoutSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listOrdersSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional()
  }),
  params: emptyParams
});
