import multer from "multer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ApiError } from "../utils/apiError.js";
import { temporaryUploadDirectory } from "../config/mediaStorage.js";

const storage = multer.diskStorage({
  destination(req, file, callback) {
    try {
      mkdirSync(temporaryUploadDirectory, { recursive: true });
      callback(null, temporaryUploadDirectory);
    } catch (error) {
      callback(error);
    }
  },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  }
});

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "application/pdf"
]);

export const upload = multer({
  storage,
  limits: {
    fileSize: 250 * 1024 * 1024
  },
  fileFilter(req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(ApiError.badRequest("Unsupported file type"));
    }

    return callback(null, true);
  }
});
