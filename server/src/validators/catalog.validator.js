import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Expected a valid MongoDB ObjectId");
const slug = z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const emptyParams = z.object({}).passthrough();
const emptyBody = z.object({}).passthrough();
const cloudAsset = z.object({
  url: z.string().trim().url().or(z.literal("")),
  publicId: z.string().trim().max(200).optional()
});
const videoAsset = cloudAsset.extend({
  provider: z.enum(["cloudinary", "external", "local", "none"]).optional()
});
const resource = z.object({
  title: z.string().trim().min(2).max(120),
  url: z.string().trim().url(),
  type: z.enum(["pdf", "link", "file"]).optional()
});
const courseInputSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: slug.optional(),
  subtitle: z.string().trim().max(220).optional(),
  description: z.string().trim().min(20).max(10000),
  level: z.enum(["beginner", "intermediate", "advanced", "all-levels"]).optional(),
  language: z.string().trim().min(2).max(12).optional(),
  price: z.number().min(0).optional(),
  compareAtPrice: z.number().min(0).optional(),
  currency: z.string().trim().length(3).optional(),
  status: z.enum(["draft", "review", "published"]).optional(),
  thumbnail: cloudAsset.optional(),
  promoVideo: cloudAsset.optional(),
  category: objectId,
  outcomes: z.array(z.string().trim().min(2).max(180)).max(20).optional(),
  requirements: z.array(z.string().trim().min(2).max(180)).max(20).optional(),
  tags: z.array(z.string().trim().min(2).max(40)).max(20).optional(),
  sections: z.array(z.object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(500).optional(),
    order: z.number().int().min(0),
    lessons: z.array(z.object({
      title: z.string().trim().min(2).max(160),
      slug,
      description: z.string().trim().max(1000).optional(),
      durationSeconds: z.number().int().min(0).optional(),
      video: videoAsset.optional(),
      resources: z.array(resource).max(20).optional(),
      isPreview: z.boolean().optional(),
      order: z.number().int().min(0)
    })).optional()
  })).optional()
});

export const listCategoriesSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    slug: slug.optional(),
    description: z.string().trim().max(500).optional(),
    parent: objectId.optional(),
    isActive: z.boolean().optional()
  }),
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listCoursesSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    category: objectId.optional(),
    level: z.enum(["beginner", "intermediate", "advanced", "all-levels"]).optional(),
    search: z.string().trim().max(120).optional().transform((val) => (val ? val : undefined)),
    sort: z.enum(["publishedAt", "-publishedAt", "price", "-price", "ratingAverage", "-ratingAverage"]).optional(),
    priceType: z.enum(["free", "paid", ""]).optional(),
    minRating: z.coerce.number().min(0).max(5).optional()
  }),
  params: emptyParams
});

export const getCourseSchema = z.object({
  body: emptyBody,
  query: z.object({}).passthrough(),
  params: z.object({
    slug
  })
});

export const createCourseSchema = z.object({
  body: courseInputSchema,
  query: z.object({}).passthrough(),
  params: emptyParams
});

export const listMyCoursesSchema = z.object({
  body: emptyBody,
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    status: z.enum(["draft", "review", "published", "archived"]).optional(),
    sort: z.enum(["updatedAt", "-updatedAt", "createdAt", "-createdAt", "title", "-title"]).optional()
  }),
  params: emptyParams
});

export const updateCourseSchema = z.object({
  body: courseInputSchema
    .partial()
    .refine((payload) => Object.keys(payload).length > 0, "Provide at least one course field to update"),
  query: z.object({}).passthrough(),
  params: z.object({
    courseId: objectId
  })
});
