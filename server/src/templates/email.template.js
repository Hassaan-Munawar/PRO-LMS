import { formatCurrency, formatDate } from "../helpers/formatters.helper.js";

function baseEmailLayout({ title, preview, content }) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 0; }
    .wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
    .header { background: #0f172a; padding: 24px 32px; text-align: left; }
    .brand { color: #ffffff; font-size: 20px; font-weight: bold; letter-spacing: -0.5px; margin: 0; }
    .body { padding: 32px; line-height: 1.6; }
    .btn { display: inline-block; background-color: #2563eb; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px; margin-top: 20px; }
    .footer { padding: 24px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1 class="brand">PROLMS</h1>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} PROLMS. All rights reserved.</p>
      <p>If you did not request this email, please ignore it or contact support.</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

export function verificationEmailTemplate({ name, verifyUrl }) {
  const content = `
    <h2>Welcome to PROLMS, ${name}!</h2>
    <p>Thank you for signing up. Please verify your email address to unlock your account and begin learning or teaching.</p>
    <p><a href="${verifyUrl}" class="btn">Verify Email Address</a></p>
    <p style="margin-top: 28px; font-size: 13px; color: #64748b;">Or copy this URL into your browser: <br><a href="${verifyUrl}" style="color: #2563eb;">${verifyUrl}</a></p>
    <p style="font-size: 13px; color: #64748b;">This link will expire in 24 hours.</p>
  `;
  return baseEmailLayout({ title: "Verify your PROLMS account", preview: "Verify your email to get started", content });
}

export function passwordResetEmailTemplate({ name, resetUrl }) {
  const content = `
    <h2>Password Reset Request</h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset your password. Click the button below to choose a new password.</p>
    <p><a href="${resetUrl}" class="btn">Reset Password</a></p>
    <p style="margin-top: 28px; font-size: 13px; color: #64748b;">Or copy this URL into your browser: <br><a href="${resetUrl}" style="color: #2563eb;">${resetUrl}</a></p>
    <p style="font-size: 13px; color: #64748b;">This link is valid for 30 minutes. If you did not make this request, you can safely ignore this email.</p>
  `;
  return baseEmailLayout({ title: "Reset your PROLMS password", preview: "Reset password instructions", content });
}

export function orderReceiptEmailTemplate({ name, order }) {
  const itemsHtml = (order.items || [])
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px 0;">${item.title}</td>
        <td style="padding: 10px 0; text-align: right; font-weight: 600;">${formatCurrency(item.price, order.currency)}</td>
      </tr>`
    )
    .join("");

  const content = `
    <h2>Order Receipt & Enrollment Confirmation</h2>
    <p>Hi ${name}, thank you for your order!</p>
    <p>Order ID: <strong>${order._id || order.id}</strong><br>Date: ${formatDate(order.createdAt || new Date())}</p>
    <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
      <thead>
        <tr style="border-bottom: 2px solid #cbd5e1; text-align: left; color: #64748b; font-size: 13px;">
          <th style="padding: 8px 0;">Course</th>
          <th style="padding: 8px 0; text-align: right;">Price</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
      <tfoot>
        ${order.discountTotal > 0 ? `
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Discount (${order.couponCode || "Coupon"})</td>
          <td style="padding: 8px 0; text-align: right; color: #16a34a;">-${formatCurrency(order.discountTotal, order.currency)}</td>
        </tr>` : ""}
        <tr style="border-top: 2px solid #0f172a; font-weight: bold; font-size: 16px;">
          <td style="padding: 12px 0;">Total Paid</td>
          <td style="padding: 12px 0; text-align: right;">${formatCurrency(order.total, order.currency)}</td>
        </tr>
      </tfoot>
    </table>
    <p><a href="${process.env.CLIENT_URL || "http://localhost:5173"}/student" class="btn">Go to My Courses</a></p>
  `;
  return baseEmailLayout({ title: "Your PROLMS Order Receipt", preview: "Your enrollment is confirmed", content });
}

export function certificateAwardedEmailTemplate({ name, courseTitle, certificateUrl }) {
  const content = `
    <h2>Congratulations, ${name}!</h2>
    <p>You have successfully completed <strong>${courseTitle}</strong> on PROLMS!</p>
    <p>Your official verifiable Certificate of Completion is ready to view and share.</p>
    <p><a href="${certificateUrl}" class="btn">View Your Certificate</a></p>
    <p style="margin-top: 24px; font-size: 13px; color: #64748b;">Keep up the great work on your learning journey!</p>
  `;
  return baseEmailLayout({ title: `Certificate of Completion: ${courseTitle}`, preview: "Congratulations on completing your course!", content });
}
