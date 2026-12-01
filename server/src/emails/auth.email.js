import { env } from "../config/env.js";
import { verificationEmailTemplate, passwordResetEmailTemplate } from "../templates/email.template.js";

function clientBaseUrl() {
  return (env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");
}

export function verificationEmail({ name, token }) {
  const verifyUrl = `${clientBaseUrl()}/verify-email?token=${token}`;

  return {
    subject: "Verify your PROLMS account",
    text: `Hi ${name}, verify your PROLMS account here: ${verifyUrl}`,
    html: verificationEmailTemplate({ name, verifyUrl })
  };
}

export function passwordResetEmail({ name, token }) {
  const resetUrl = `${clientBaseUrl()}/reset-password?token=${token}`;

  return {
    subject: "Reset your PROLMS password",
    text: `Hi ${name}, reset your PROLMS password here: ${resetUrl}`,
    html: passwordResetEmailTemplate({ name, resetUrl })
  };
}
