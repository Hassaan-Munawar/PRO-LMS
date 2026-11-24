import { z } from "zod";

export const validateCouponSchema = z.object({
  body: z.object({
    code: z.string().min(2).max(30)
  })
});

export const createCouponSchema = z.object({
  body: z.object({
    code: z.string().min(2).max(30),
    discountType: z.enum(["percentage", "fixed"]).default("percentage"),
    discountAmount: z.number().min(0),
    minPurchaseAmount: z.number().min(0).optional().default(0),
    maxDiscountAmount: z.number().min(0).nullable().optional(),
    expirationDate: z.string().datetime().nullable().optional(),
    usageLimit: z.number().int().min(1).nullable().optional(),
    applicableCourses: z.array(z.string()).optional().default([]),
    isActive: z.boolean().optional().default(true)
  })
});

export const updateCouponSchema = z.object({
  params: z.object({
    couponId: z.string().min(1)
  }),
  body: z.object({
    discountType: z.enum(["percentage", "fixed"]).optional(),
    discountAmount: z.number().min(0).optional(),
    minPurchaseAmount: z.number().min(0).optional(),
    maxDiscountAmount: z.number().min(0).nullable().optional(),
    expirationDate: z.string().datetime().nullable().optional(),
    usageLimit: z.number().int().min(1).nullable().optional(),
    applicableCourses: z.array(z.string()).optional(),
    isActive: z.boolean().optional()
  })
});

export const couponIdSchema = z.object({
  params: z.object({
    couponId: z.string().min(1)
  })
});
