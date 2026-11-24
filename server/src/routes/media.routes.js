import { Router } from "express";
import { uploadMedia } from "../controllers/media.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadMediaSchema } from "../validators/media.validator.js";

export const mediaRouter = Router();

mediaRouter.post(
  "/",
  authenticate,
  authorize("instructor", "admin"),
  upload.single("file"),
  validate(uploadMediaSchema),
  asyncHandler(uploadMedia)
);
