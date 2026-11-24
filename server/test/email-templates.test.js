import assert from "node:assert/strict";
import test from "node:test";
import {
  verificationEmailTemplate,
  passwordResetEmailTemplate,
  orderReceiptEmailTemplate,
  certificateAwardedEmailTemplate
} from "../src/templates/email.template.js";

test("verificationEmailTemplate renders recipient name and verification URL", () => {
  const html = verificationEmailTemplate({
    name: "Alex Learner",
    verifyUrl: "http://localhost:5173/verify-email?token=abc123xyz"
  });

  assert.match(html, /Alex Learner/);
  assert.match(html, /http:\/\/localhost:5173\/verify-email\?token=abc123xyz/);
  assert.match(html, /PROLMS/);
});

test("passwordResetEmailTemplate renders recipient name and reset URL", () => {
  const html = passwordResetEmailTemplate({
    name: "Jane Instructor",
    resetUrl: "http://localhost:5173/reset-password?token=resetToken456"
  });

  assert.match(html, /Jane Instructor/);
  assert.match(html, /http:\/\/localhost:5173\/reset-password\?token=resetToken456/);
  assert.match(html, /Reset Password/);
});

test("orderReceiptEmailTemplate displays order items and totals", () => {
  const mockOrder = {
    _id: "order_mock_001",
    createdAt: new Date("2026-06-01T12:00:00Z"),
    items: [
      { title: "Complete Web Development", price: 99 },
      { title: "React 19 Deep Dive", price: 49 }
    ],
    currency: "USD",
    subtotal: 148,
    discountTotal: 20,
    couponCode: "SUMMER20",
    total: 128
  };

  const html = orderReceiptEmailTemplate({
    name: "John Student",
    order: mockOrder
  });

  assert.match(html, /John Student/);
  assert.match(html, /Complete Web Development/);
  assert.match(html, /React 19 Deep Dive/);
  assert.match(html, /SUMMER20/);
  assert.match(html, /\$128\.00/);
});

test("certificateAwardedEmailTemplate includes certificate URL and course name", () => {
  const html = certificateAwardedEmailTemplate({
    name: "Maria Doe",
    courseTitle: "Cloud Architecture Masterclass",
    certificateUrl: "http://localhost:5173/certificates"
  });

  assert.match(html, /Maria Doe/);
  assert.match(html, /Cloud Architecture Masterclass/);
  assert.match(html, /View Your Certificate/);
});
