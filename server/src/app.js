import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import hpp from "hpp";
import morgan from "morgan";
import xss from "xss-clean";
import "dotenv/config"
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { analyticsRouter } from "./routes/analytics.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { assignmentRouter } from "./routes/assignment.routes.js";
import { assignmentSubmissionRouter } from "./routes/assignmentSubmission.routes.js";
import { cartRouter } from "./routes/cart.routes.js";
import { catalogRouter } from "./routes/catalog.routes.js";
import { certificateRouter } from "./routes/certificate.routes.js";
import { checkoutRouter } from "./routes/checkout.routes.js";
import { couponRouter } from "./routes/coupon.routes.js";
import { reportRouter } from "./routes/report.routes.js";
import { discussionRouter } from "./routes/discussion.routes.js";
import { docsRouter } from "./routes/docs.routes.js";
import { enrollmentRouter } from "./routes/enrollment.routes.js";
import { mediaRouter } from "./routes/media.routes.js";
import { messageRouter } from "./routes/message.routes.js";
import { notificationRouter } from "./routes/notification.routes.js";
import { profileRouter } from "./routes/profile.routes.js";
import { quizRouter } from "./routes/quiz.routes.js";
import { reviewRouter } from "./routes/review.routes.js";
import { wishlistRouter } from "./routes/wishlist.routes.js";
import { sendSuccess } from "./utils/apiResponse.js";
import { mediaRootDirectory } from "./config/mediaStorage.js";
import { env } from "./config/env.js";

function normalizeOrigin(origin) {
  return origin.trim().replace(/\/+$/, "");
}

function getAllowedOrigins() {
  const configured = env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(",").map(normalizeOrigin).filter(Boolean)
    : [];

  return new Set([
    "https://hprolms.vercel.app",
    "http://localhost:5173",
    normalizeOrigin(env.CLIENT_URL),
    ...configured
  ]);
}

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet());
  const allowedOrigins = getAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true
    })
  );

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false
    })
  );
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use(xss());
  app.use(hpp());
  app.use(
    "/uploads",
    express.static(mediaRootDirectory, {
      dotfiles: "deny",
      index: false,
      maxAge: process.env.NODE_ENV === "production" ? "7d" : 0,
      setHeaders(res) {
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      }
    })
  );

  if (process.env.NODE_ENV !== "test") {
    app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
  }

  app.get("/", (req, res) => {
    sendSuccess(res, {
      message: "PROLMS API is running",
      data: {
        service: "prolms-api",
        health: "/api/v1/health",
        docs: "/api/v1/docs"
      }
    });
  });

  // Forward browser visits for client auth routes to the configured frontend URL
  app.get(["/reset-password", "/verify-email"], (req, res, next) => {
    const targetUrl = new URL(req.originalUrl, normalizeOrigin(env.CLIENT_URL));

    if (targetUrl.host && targetUrl.host !== req.get("host")) {
      return res.redirect(302, targetUrl.toString());
    }

    return next();
  });

  app.get("/api/v1/health", (req, res) => {
    sendSuccess(res, {
      message: "PROLMS API is healthy",
      data: {
        service: "prolms-api",
        environment: process.env.NODE_ENV,
        uptime: process.uptime()
      }
    });
  });

  app.use("/api/v1/analytics", analyticsRouter);
  app.use("/api/v1/admin", adminRouter);
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/assignments", assignmentRouter);
  app.use("/api/v1/assignment-submissions", assignmentSubmissionRouter);
  app.use("/api/v1/cart", cartRouter);
  app.use("/api/v1/catalog", catalogRouter);
  app.use("/api/v1/certificates", certificateRouter);
  app.use("/api/v1/checkout", checkoutRouter);
  app.use("/api/v1/coupons", couponRouter);
  app.use("/api/v1/reports", reportRouter);
  app.use("/api/v1/discussions", discussionRouter);
  app.use("/api/v1/docs", docsRouter);
  app.use("/api/v1/enrollments", enrollmentRouter);
  app.use("/api/v1/media", mediaRouter);
  app.use("/api/v1/messages", messageRouter);
  app.use("/api/v1/notifications", notificationRouter);
  app.use("/api/v1/profile", profileRouter);
  app.use("/api/v1/quizzes", quizRouter);
  app.use("/api/v1/reviews", reviewRouter);
  app.use("/api/v1/wishlist", wishlistRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
