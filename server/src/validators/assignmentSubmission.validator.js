import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

const attachmentSchema = z.object({
  url: z.string().trim().url(),
  name: z.string().trim().min(1).max(160),
  type: z.enum(["file", "link"]).optional()
});

export const submitAssignmentSchema = z.object({
  body: z.object({
    assignmentId: objectId,
    body: z.string().trim().max(10000).optional(),
    attachments: z.array(attachmentSchema).max(20).optional()
  }),
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listAssignmentSubmissionsSchema = z.object({
  body: emptyBody,
  query: z.object({
    assignmentId: objectId,
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional()
  }),
  params: emptyParams
});

export const gradeAssignmentSubmissionSchema = z.object({
  body: z.object({
    score: z.number().min(0),
    feedback: z.string().trim().max(5000).optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    submissionId: objectId
  })
});

export const getMySubmissionSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: z.object({
    assignmentId: objectId
  })
});
