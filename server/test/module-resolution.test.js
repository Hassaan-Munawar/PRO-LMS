import assert from "node:assert/strict";
import test from "node:test";

test("All core server services, routes, and app resolve imports without error", async () => {
  const { createApp } = await import("../src/app.js");
  assert.equal(typeof createApp, "function");

  const { initSocket, emitToUser, emitToConversation } = await import("../src/config/socket.js");
  assert.equal(typeof initSocket, "function");
  assert.equal(typeof emitToUser, "function");
  assert.equal(typeof emitToConversation, "function");

  const { reportService } = await import("../src/services/report.service.js");
  assert.equal(typeof reportService.getPlatformReport, "function");
  assert.equal(typeof reportService.exportReportCsv, "function");

  const { couponService } = await import("../src/services/coupon.service.js");
  assert.equal(typeof couponService.validateForCart, "function");

  const { checkoutService } = await import("../src/services/checkout.service.js");
  assert.equal(typeof checkoutService.payOrder, "function");

  const { adminService } = await import("../src/services/admin.service.js");
  assert.equal(typeof adminService.updateCourseStatus, "function");

  const { catalogService } = await import("../src/services/catalog.service.js");
  assert.equal(typeof catalogService.updateCategory, "function");
  assert.equal(typeof catalogService.deleteCategory, "function");

  const app = createApp();
  assert.ok(app);

  const vercelHandlerModule = await import("../api/index.js");
  assert.equal(typeof vercelHandlerModule.default, "function");
});
