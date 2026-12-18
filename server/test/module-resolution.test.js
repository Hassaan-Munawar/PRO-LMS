import assert from "node:assert/strict";
import test from "node:test";

test("All core server services, routes, and app resolve imports without error", async () => {
  const { createApp } = await import("../src/app.js");
  assert.equal(typeof createApp, "function");

  const {
    initSocket,
    emitToUser,
    emitToConversation,
    emitToCourse,
    getOnlineUserIds
  } = await import("../src/config/socket.js");
  assert.equal(typeof initSocket, "function");
  assert.equal(typeof emitToUser, "function");
  assert.equal(typeof emitToConversation, "function");
  assert.equal(typeof emitToCourse, "function");
  assert.equal(typeof getOnlineUserIds, "function");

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

  const { env } = await import("../src/config/env.js");
  const { resolveFrontendOrigin } = await import("../src/config/origins.js");
  const { passwordResetEmail } = await import("../src/emails/auth.email.js");
  const resetEmail = passwordResetEmail({ name: "Alex", token: "testtoken123" });
  const expectedBase = env.CLIENT_URL.replace(/\/+$/, "");
  assert.ok(resetEmail.text.includes(`${expectedBase}/reset-password?token=testtoken123`));

  const resolvedFromHeader = resolveFrontendOrigin({
    get(name) {
      const headers = {
        host: "api.example.com",
        origin: "https://hprolms.vercel.app"
      };
      return headers[name.toLowerCase()];
    }
  });
  assert.equal(resolvedFromHeader, "https://hprolms.vercel.app");

  const customEmail = passwordResetEmail({
    name: "Alex",
    token: "testtoken123",
    clientUrl: "https://hprolms.vercel.app/"
  });
  assert.ok(customEmail.text.includes("https://hprolms.vercel.app/reset-password?token=testtoken123"));

  const http = await import("node:http");
  await new Promise((resolve, reject) => {
    const mockReq = new http.IncomingMessage({ remoteAddress: "127.0.0.1" });
    mockReq.method = "GET";
    mockReq.url = "/reset-password?token=testtoken123";
    mockReq.headers = { host: "api.example.com" };

    const mockRes = new http.ServerResponse(mockReq);
    const originalEnd = mockRes.end.bind(mockRes);
    mockRes.end = (...args) => {
      try {
        assert.equal(mockRes.statusCode, 302);
        assert.equal(
          mockRes.getHeader("location"),
          `${expectedBase}/reset-password?token=testtoken123`
        );
        resolve();
      } catch (err) {
        reject(err);
      }
      return originalEnd(...args);
    };
    app(mockReq, mockRes, reject);
  });

  const vercelHandlerModule = await import("../api/index.js");
  assert.equal(typeof vercelHandlerModule.default, "function");

  const { listCourseDiscussionsSchema, createDiscussionSchema } = await import(
    "../src/validators/discussion.validator.js"
  );
  const parsedQuery = listCourseDiscussionsSchema.safeParse({
    body: {},
    query: { courseId: "507f1f77bcf86cd799439011", search: "", page: "1", limit: "50" },
    params: {}
  });
  assert.equal(parsedQuery.success, true);
  assert.equal(parsedQuery.data.query.search, undefined);

  const parsedCreate = createDiscussionSchema.safeParse({
    body: {
      courseId: "507f1f77bcf86cd799439011",
      lessonId: "",
      title: "Question about lesson 1",
      body: "Hi"
    },
    query: {},
    params: {}
  });
  assert.equal(parsedCreate.success, true);
  assert.equal(parsedCreate.data.body.lessonId, undefined);

  const { messageService } = await import("../src/services/message.service.js");
  const instructorContacts = await messageService.listContacts({ id: "507f1f77bcf86cd799439011", role: "instructor" });
  assert.deepEqual(instructorContacts, []);
  await assert.rejects(
    () => messageService.createConversation(
      { id: "507f1f77bcf86cd799439011", role: "instructor" },
      { participantIds: ["507f1f77bcf86cd799439012"] }
    ),
    /Instructors cannot start new conversations/
  );
});
