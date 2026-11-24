import { analyticsService } from "../services/analytics.service.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export async function trackEvent(req, res) {
  const event = await analyticsService.track(req.user, req.validated.body, req);

  return sendCreated(res, {
    message: "Analytics event tracked successfully",
    data: { event }
  });
}

export async function platformSummary(req, res) {
  const summary = await analyticsService.platformSummary(req.validated.query);

  return sendSuccess(res, {
    message: "Platform analytics retrieved successfully",
    data: { summary }
  });
}
