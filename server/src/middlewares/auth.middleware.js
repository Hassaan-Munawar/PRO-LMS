import jwt from "jsonwebtoken";
import "dotenv/config"
import { userRepository } from "../repositories/user.repository.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function getBearerToken(req) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }

  return header.slice("Bearer ".length);
}

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req);

  if (!token) {
    throw ApiError.unauthorized("Authentication token is required");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw ApiError.unauthorized("Authentication token is invalid or expired");
  }

  const user = await userRepository.findById(decoded.sub);

  if (!user) {
    throw ApiError.unauthorized("User account no longer exists");
  }

  req.user = user;
  return next();
});

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentication is required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden("You do not have permission to perform this action"));
    }

    return next();
  };
}
