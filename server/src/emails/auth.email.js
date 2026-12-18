import { env } from "../config/env.js";
import { normalizeOrigin } from "../config/origins.js";
import { verificationEmailTemplate, passwordResetEmailTemplate } from "../templates/email.template.js";

function resolveBaseUrl(clientUrl) {
  return normalizeOrigin(clientUrl || env.CLIENT_URL || "http://localhost:5173");
}

export function verificationEmail({ name, token, clientUrl }) {
  const verifyUrl = `${resolveBaseUrl(clientUrl)}/verify-email?token=${token}`;

  return {
    subject: "Verify your PROLMS account",
    text: `Hi ${name}, verify your PROLMS account here: ${verifyUrl}`,
    html: verificationEmailTemplate({ name, verifyUrl })
  };
}

export function passwordResetEmail({ name, token, clientUrl }) {
  const resetUrl = `${resolveBaseUrl(clientUrl)}/reset-password?token=${token}`;

  return {
    subject: "Reset your PROLMS password",
    text: `Hi ${name}, reset your PROLMS password here: ${resetUrl}`,
    html: passwordResetEmailTemplate({ name, resetUrl })
  };
}
