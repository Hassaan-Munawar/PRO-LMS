import { certificateService } from "../services/certificate.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function issueCertificate(req, res) {
  const certificate = await certificateService.issueCertificate(req.user, req.validated.body.enrollmentId);

  return sendCreated(res, {
    message: "Certificate issued successfully",
    data: { certificate }
  });
}

export async function listMyCertificates(req, res) {
  const result = await certificateService.listMyCertificates(req.user, req.validated.query);

  return sendSuccess(res, {
    message: "Certificates retrieved successfully",
    data: { certificates: result.certificates },
    meta: result.meta
  });
}

export async function verifyCertificate(req, res) {
  const certificate = await certificateService.verifyCertificate(req.validated.params.certificateNumber);

  return sendSuccess(res, {
    message: "Certificate verified successfully",
    data: { certificate }
  });
}
