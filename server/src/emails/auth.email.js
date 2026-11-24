import "dotenv/config";
import { verificationEmailTemplate, passwordResetEmailTemplate } from "../templates/email.template.js";

export function verificationEmail({ name, token }) {
  const verifyUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/verify-email?token=${token}`;

  return {
    subject: "Verify your PROLMS account",
    text: `Hi ${name}, verify your PROLMS account here: ${verifyUrl}`,
    html: verificationEmailTemplate({ name, verifyUrl })
  };
}

export function passwordResetEmail({ name, token }) {
  const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password?token=${token}`;

  return {
    subject: "Reset your PROLMS password",
    text: `Hi ${name}, reset your PROLMS password here: ${resetUrl}`,
    html: passwordResetEmailTemplate({ name, resetUrl })
  };
}
