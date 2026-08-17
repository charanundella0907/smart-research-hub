import nodemailer from 'nodemailer';
import { mailConfig } from '../config/mailConfig';

const transporter = nodemailer.createTransport({
  host: mailConfig.host,
  port: mailConfig.port,
  secure: mailConfig.secure,
  auth: {
    user: mailConfig.user,
    pass: mailConfig.pass,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

export async function sendMail(toEmail: string, subject: string, html: string) {
  const mailOptions = {
    from: `"${mailConfig.fromName}" <${mailConfig.fromEmail}>`,
    to: toEmail,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (err: any) {
    console.log(`[SMTP Notice] Email delivery to ${toEmail}: ${err?.message || err}`);
    return { success: false, error: err?.message };
  }
}
