import { z } from "zod";

const email = z.string().trim().email().max(160).toLowerCase();
const password = z
  .string()
  .min(8)
  .max(128)
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[0-9]/, "Password must contain a number");

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email,
    password,
    role: z.enum(["student", "instructor"]).default("student")
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password: z.string().min(1)
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const tokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1).optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(32)
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(32),
    password
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});
