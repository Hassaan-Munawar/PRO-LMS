import { createEmailTransport, emailConfigured } from "../config/email.js";
import "dotenv/config"
import { logger } from "../utils/logger.js";

export class EmailService {
  constructor() {
    this.transport = createEmailTransport();
  }

  async send({ to, subject, text, html }) {
    if (!emailConfigured() || !this.transport) {
      logger.warn("Email skipped because SMTP is not configured", { to, subject });
      return { skipped: true };
    }

    const info = await this.transport.sendMail({
      from: `"PROLMS" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html
    });

    logger.info("Email sent", { to, subject, messageId: info.messageId });
    return info;
  }
}

export const emailService = new EmailService();
