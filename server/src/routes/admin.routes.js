import { Router } from "express";
import { listCourses, listOrders, listUsers, updateCourseStatus, updateUser } from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listAdminCoursesSchema,
  listAdminOrdersSchema,
  listUsersSchema,
  updateUserSchema
} from "../validators/admin.validator.js";

export const adminRouter = Router();

adminRouter.use(authenticate, authorize("admin"));
adminRouter.get("/users", validate(listUsersSchema), asyncHandler(listUsers));
adminRouter.patch("/users/:userId", validate(updateUserSchema), asyncHandler(updateUser));
adminRouter.get("/courses", validate(listAdminCoursesSchema), asyncHandler(listCourses));
adminRouter.patch("/courses/:courseId/status", asyncHandler(updateCourseStatus));
adminRouter.get("/orders", validate(listAdminOrdersSchema), asyncHandler(listOrders));
