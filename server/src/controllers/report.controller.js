import { reportService } from "../services/report.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function getPlatformReport(req, res) {
  const data = await reportService.getPlatformReport();
  sendSuccess(res, { message: "Platform report generated", data });
}

export async function getRevenueReport(req, res) {
  const data = await reportService.getRevenueReport(req.query);
  sendSuccess(res, { message: "Revenue report generated", data });
}

export async function exportReportCsv(req, res) {
  const type = req.params.type || "revenue";
  const csv = await reportService.exportReportCsv(type);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="prolms-${type}-report-${Date.now()}.csv"`);
  return res.status(200).send(csv);
}
