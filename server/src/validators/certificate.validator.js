import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const emptyBody = z.object({}).passthrough();

export const issueCertificateSchema = z.object({
  body: z.object({
    enrollmentId: objectId
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const listCertificatesSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional()
  }),
  params: z.object({}).passthrough()
});

export const verifyCertificateSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: z.object({
    certificateNumber: z.string().trim().min(8).max(40)
  })
});
