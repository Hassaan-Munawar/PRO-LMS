import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

const attachmentSchema = z.object({
  url: z.string().trim().url(),
  name: z.string().trim().min(1).max(160),
  type: z.enum(["file", "link"]).optional()
});

export const createAssignmentSchema = z.object({
  body: z.object({
    course: objectId,
    lessonId: objectId.optional(),
    title: z.string().trim().min(3).max(180),
    instructions: z.string().trim().min(20).max(10000),
    dueAt: z.coerce.date().optional(),
    maxScore: z.number().int().min(1).optional(),
    attachments: z.array(attachmentSchema).max(20).optional(),
    isPublished: z.boolean().optional()
  }),
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listCourseAssignmentsSchema = z.object({
  body: emptyBody,
  query: z.object({
    courseId: objectId
  }),
  params: emptyParams
});

export const listInstructorAssignmentsSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional()
  }),
  params: emptyParams
});
