import { Router } from "express";
import {
  createCategory,
  createCourse,
  deleteCategory,
  getCourse,
  listCategories,
  listCourses,
  listMyCourses,
  updateCategory,
  updateCourse
} from "../controllers/catalog.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createCategorySchema,
  createCourseSchema,
  getCourseSchema,
  listCategoriesSchema,
  listCoursesSchema,
  listMyCoursesSchema,
  updateCourseSchema
} from "../validators/catalog.validator.js";

export const catalogRouter = Router();

catalogRouter.get("/categories", validate(listCategoriesSchema), asyncHandler(listCategories));
catalogRouter.post(
  "/categories",
  authenticate,
  authorize("admin"),
  validate(createCategorySchema),
  asyncHandler(createCategory)
);
catalogRouter.patch(
  "/categories/:categoryId",
  authenticate,
  authorize("admin"),
  asyncHandler(updateCategory)
);
catalogRouter.delete(
  "/categories/:categoryId",
  authenticate,
  authorize("admin"),
  asyncHandler(deleteCategory)
);
catalogRouter.get("/courses", validate(listCoursesSchema), asyncHandler(listCourses));
catalogRouter.get(
  "/my-courses",
  authenticate,
  authorize("instructor", "admin"),
  validate(listMyCoursesSchema),
  asyncHandler(listMyCourses)
);
catalogRouter.get("/courses/:slug", validate(getCourseSchema), asyncHandler(getCourse));
catalogRouter.post(
  "/courses",
  authenticate,
  authorize("instructor", "admin"),
  validate(createCourseSchema),
  asyncHandler(createCourse)
);
catalogRouter.patch(
  "/courses/:courseId",
  authenticate,
  authorize("instructor", "admin"),
  validate(updateCourseSchema),
  asyncHandler(updateCourse)
);
