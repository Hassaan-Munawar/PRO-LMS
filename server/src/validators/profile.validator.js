import { z } from "zod";

const emptyBody = z.object({}).passthrough();
const emptyParams = z.object({}).passthrough();
const emptyQuery = z.object({}).passthrough();

const password = z
  .string()
  .min(8)
  .max(128)
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[0-9]/, "Password must contain a number");

export const getMeSchema = z.object({
  body: emptyBody,
  query: emptyQuery,
  params: emptyParams
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    bio: z.string().trim().max(500).optional(),
    avatar: z.object({
      url: z.string().trim().url().or(z.literal("")).optional(),
      publicId: z.string().trim().max(200).optional()
    }).optional()
  }),
  query: emptyQuery,
  params: emptyParams
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: password
  }),
  query: emptyQuery,
  params: emptyParams
});
