import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();

const optionSchema = z.object({
  text: z.string().trim().min(1).max(300),
  isCorrect: z.boolean().optional()
});

const questionSchema = z.object({
  prompt: z.string().trim().min(3).max(1000),
  type: z.enum(["single-choice", "multiple-choice"]).optional(),
  points: z.number().int().min(1).optional(),
  options: z.array(optionSchema).min(2).max(8),
  explanation: z.string().trim().max(1000).optional(),
  order: z.number().int().min(0)
});

export const createQuizSchema = z.object({
  body: z.object({
    course: objectId,
    lessonId: objectId.optional(),
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().max(1000).optional(),
    questions: z.array(questionSchema).min(1).max(100),
    passingScorePercent: z.number().int().min(1).max(100).optional(),
    timeLimitMinutes: z.number().int().min(0).optional(),
    maxAttempts: z.number().int().min(1).optional(),
    isPublished: z.boolean().optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const listCourseQuizzesSchema = z.object({
  body: emptyBody,
  query: z.object({
    courseId: objectId
  }),
  params: z.object({}).passthrough()
});

export const quizIdSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: z.object({
    quizId: objectId
  })
});

export const submitQuizSchema = z.object({
  body: z.object({
    answers: z.array(z.object({
      questionId: objectId,
      optionIds: z.array(objectId).min(1)
    })).min(1)
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    quizId: objectId
  })
});
