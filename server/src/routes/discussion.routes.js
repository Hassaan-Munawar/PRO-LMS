import { Router } from "express";
import {
  createDiscussion,
  listCourseDiscussions,
  moderateDiscussion,
  replyToDiscussion
} from "../controllers/discussion.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createDiscussionSchema,
  listCourseDiscussionsSchema,
  moderateDiscussionSchema,
  replyDiscussionSchema
} from "../validators/discussion.validator.js";

export const discussionRouter = Router();

discussionRouter.use(authenticate);
discussionRouter.get("/", validate(listCourseDiscussionsSchema), asyncHandler(listCourseDiscussions));
discussionRouter.post("/", validate(createDiscussionSchema), asyncHandler(createDiscussion));
discussionRouter.post("/:discussionId/replies", validate(replyDiscussionSchema), asyncHandler(replyToDiscussion));
discussionRouter.patch("/:discussionId/moderation", validate(moderateDiscussionSchema), asyncHandler(moderateDiscussion));
