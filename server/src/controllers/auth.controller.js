import "dotenv/config";
import { env } from "../config/env.js";
import { resolveFrontendOrigin } from "../config/origins.js";
import { authService } from "../services/auth.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

const refreshCookieOptions = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000
};

function setRefreshCookie(res, refreshToken) {
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
}

function clearRefreshCookie(res) {
  res.clearCookie("refreshToken", refreshCookieOptions);
}

export async function register(req, res) {
  const result = await authService.register(req.validated.body, resolveFrontendOrigin(req));
  setRefreshCookie(res, result.tokens.refreshToken);

  return sendCreated(res, {
    message: "Account created successfully",
    data: result
  });
}

export async function login(req, res) {
  const result = await authService.login(req.validated.body);
  setRefreshCookie(res, result.tokens.refreshToken);

  return sendSuccess(res, {
    message: "Logged in successfully",
    data: result
  });
}

export async function refresh(req, res) {
  const refreshToken = req.cookies.refreshToken || req.validated.body.refreshToken;
  const result = await authService.refresh(refreshToken);
  setRefreshCookie(res, result.tokens.refreshToken);

  return sendSuccess(res, {
    message: "Token refreshed successfully",
    data: result
  });
}

export async function logout(req, res) {
  const refreshToken = req.cookies.refreshToken || req.validated.body.refreshToken;
  await authService.logout(refreshToken);
  clearRefreshCookie(res);

  return sendSuccess(res, {
    message: "Logged out successfully"
  });
}

export async function verifyEmail(req, res) {
  const user = await authService.verifyEmail(req.validated.body.token);

  return sendSuccess(res, {
    message: "Email verified successfully",
    data: { user }
  });
}

export async function forgotPassword(req, res) {
  const resetToken = await authService.requestPasswordReset(
    req.validated.body.email,
    resolveFrontendOrigin(req)
  );

  return sendSuccess(res, {
    message: "If the account exists, password reset instructions have been generated",
    data: resetToken && env.NODE_ENV !== "production" ? { resetToken } : null
  });
}

export async function resetPassword(req, res) {
  await authService.resetPassword(req.validated.body);

  return sendSuccess(res, {
    message: "Password reset successfully"
  });
}
