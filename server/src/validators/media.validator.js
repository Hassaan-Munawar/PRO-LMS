import { z } from "zod";

export const uploadMediaSchema = z.object({
  body: z.object({
    folder: z.string().trim().min(2).max(120).optional().default("prolms")
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});
