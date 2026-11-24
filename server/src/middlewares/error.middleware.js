import multer from "multer";
import "dotenv/config"
import { logger } from "../utils/logger.js";

export function notFoundHandler(req, res, next) {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(err, req, res, next) {
  const isMulterError = err instanceof multer.MulterError;
  const statusCode = err.statusCode || (isMulterError ? 400 : 500);
  const isServerError = statusCode >= 500;
  const message = err.code === "LIMIT_FILE_SIZE" ? "File must be 250 MB or smaller" : err.message;

  if (isServerError) {
    logger.error(err.message, {
      stack: err.stack,
      method: req.method,
      path: req.originalUrl
    });
  }

  const response = {
    success: false,
    message: process.env.NODE_ENV === "production" && isServerError ? "Internal server error" : message
  };

  if (err.details && process.env.NODE_ENV !== "production") {
    response.details = err.details;
  }

  return res.status(statusCode).json(response);
}
