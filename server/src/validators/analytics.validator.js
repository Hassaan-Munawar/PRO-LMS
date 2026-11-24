import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();

export const trackEventSchema = z.object({
  body: z.object({
    course: objectId.optional(),
    type: z.enum([
      "page_view",
      "course_view",
      "lesson_started",
      "lesson_completed",
      "quiz_submitted",
      "assignment_submitted",
      "checkout_started",
      "order_paid"
    ]),
    metadata: z.record(z.unknown()).optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const platformSummarySchema = z.object({
  body: emptyBody,
  query: z.object({
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional()
  }),
  params: z.object({}).passthrough()
});
