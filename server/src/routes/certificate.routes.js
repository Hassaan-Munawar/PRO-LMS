import { Router } from "express";
import {
  issueCertificate,
  listMyCertificates,
  verifyCertificate
} from "../controllers/certificate.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  issueCertificateSchema,
  listCertificatesSchema,
  verifyCertificateSchema
} from "../validators/certificate.validator.js";

export const certificateRouter = Router();

certificateRouter.get("/verify/:certificateNumber", validate(verifyCertificateSchema), asyncHandler(verifyCertificate));
certificateRouter.use(authenticate, authorize("student", "admin"));
certificateRouter.post("/", validate(issueCertificateSchema), asyncHandler(issueCertificate));
certificateRouter.get("/me", validate(listCertificatesSchema), asyncHandler(listMyCertificates));
