import { Router } from "express";
import { exportReportCsv, getPlatformReport, getRevenueReport } from "../controllers/report.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const reportRouter = Router();

reportRouter.use(authenticate);

reportRouter.get("/platform", authorize("admin"), asyncHandler(getPlatformReport));
reportRouter.get("/revenue", authorize("admin", "instructor"), asyncHandler(getRevenueReport));
reportRouter.get("/export/:type", authorize("admin"), asyncHandler(exportReportCsv));
