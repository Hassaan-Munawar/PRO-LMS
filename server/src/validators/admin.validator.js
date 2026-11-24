import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();

const paginationQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional()
});

export const listUsersSchema = z.object({
  body: emptyBody,
  query: paginationQuery.extend({
    role: z.enum(["student", "instructor", "admin"]).optional(),
    emailVerified: z.coerce.boolean().optional()
  }),
  params: emptyParams
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    role: z.enum(["student", "instructor", "admin"]).optional(),
    isEmailVerified: z.boolean().optional(),
    bio: z.string().trim().max(500).optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    userId: objectId
  })
});

export const listAdminCoursesSchema = z.object({
  body: emptyBody,
  query: paginationQuery.extend({
    status: z.enum(["draft", "review", "published", "archived"]).optional(),
    level: z.enum(["beginner", "intermediate", "advanced", "all-levels"]).optional()
  }),
  params: emptyParams
});

export const listAdminOrdersSchema = z.object({
  body: emptyBody,
  query: paginationQuery,
  params: emptyParams
});
