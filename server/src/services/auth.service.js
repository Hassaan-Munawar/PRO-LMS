import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import "dotenv/config"
import { passwordResetEmail, verificationEmail } from "../emails/auth.email.js";
import { userRepository } from "../repositories/user.repository.js";
import { emailService } from "./email.service.js";
import { ApiError } from "../utils/apiError.js";

const ACCESS_TOKEN_EXPIRES_IN = "15m";
const REFRESH_TOKEN_EXPIRES_IN = "7d";
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const TOKEN_BYTES = 32;

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function createOpaqueToken() {
  const token = crypto.randomBytes(TOKEN_BYTES).toString("hex");
  return {
    token,
    tokenHash: hashToken(token)
  };
}

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN
  });
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user.id, type: "refresh" }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_IN
  });
}

function sanitizeUser(user) {
  return user.toJSON();
}

export class AuthService {
  async register(payload, clientUrl) {
    const existingUser = await userRepository.findByEmail(payload.email);

    if (existingUser) {
      throw ApiError.conflict("An account with this email already exists");
    }

    const verificationToken = createOpaqueToken();
    const user = await userRepository.create({
      ...payload,
      emailVerificationToken: verificationToken.tokenHash,
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    const tokens = await this.issueAuthTokens(user);
    await emailService.send({
      to: user.email,
      ...verificationEmail({ name: user.name, token: verificationToken.token, clientUrl })
    });

    return {
      user: sanitizeUser(user),
      tokens,
      emailVerificationToken: verificationToken.token
    };
  }

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email, "+password +refreshTokens");

    if (!user || !(await user.comparePassword(password))) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    user.lastLoginAt = new Date();
    const tokens = await this.issueAuthTokens(user);

    return {
      user: sanitizeUser(user),
      tokens
    };
  }

  async refresh(refreshToken) {
    if (!refreshToken) {
      throw ApiError.unauthorized("Refresh token is required");
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
      throw ApiError.unauthorized("Invalid refresh token");
    }

    if (decoded.type !== "refresh") {
      throw ApiError.unauthorized("Invalid refresh token");
    }

    const tokenHash = hashToken(refreshToken);
    const user = await userRepository.findByRefreshTokenHash(tokenHash);

    if (!user || user.id !== decoded.sub) {
      throw ApiError.unauthorized("Refresh token has been revoked");
    }

    user.refreshTokens = user.refreshTokens.filter((entry) => entry.tokenHash !== tokenHash);
    const tokens = await this.issueAuthTokens(user);

    return {
      user: sanitizeUser(user),
      tokens
    };
  }

  async logout(refreshToken) {
    if (!refreshToken) {
      return;
    }

    const tokenHash = hashToken(refreshToken);
    const user = await userRepository.findByRefreshTokenHash(tokenHash);

    if (user) {
      user.refreshTokens = user.refreshTokens.filter((entry) => entry.tokenHash !== tokenHash);
      await userRepository.save(user);
    }
  }

  async verifyEmail(token) {
    const user = await userRepository.findByVerificationToken(hashToken(token));

    if (!user) {
      throw ApiError.badRequest("Email verification token is invalid or expired");
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await userRepository.save(user);

    return sanitizeUser(user);
  }

  async requestPasswordReset(email, clientUrl) {
    const user = await userRepository.findByEmail(email, "+passwordResetToken +passwordResetExpires");

    if (!user) {
      return null;
    }

    const resetToken = createOpaqueToken();
    user.passwordResetToken = resetToken.tokenHash;
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await userRepository.save(user);
    await emailService.send({
      to: user.email,
      ...passwordResetEmail({ name: user.name, token: resetToken.token, clientUrl })
    });

    return resetToken.token;
  }

  async resetPassword({ token, password }) {
    const user = await userRepository.findByPasswordResetToken(hashToken(token));

    if (!user) {
      throw ApiError.badRequest("Password reset token is invalid or expired");
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = [];
    await userRepository.save(user);
  }

  async issueAuthTokens(user) {
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    user.refreshTokens = [
      ...(user.refreshTokens || []).filter((entry) => entry.expiresAt > new Date()).slice(-4),
      {
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
      }
    ];

    await userRepository.save(user);

    return {
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: ACCESS_TOKEN_EXPIRES_IN
    };
  }
}

export const authService = new AuthService();
