import { sendMail } from '../utils/sendMail';
import { mailConfig } from '../config/mailConfig';

export const emailService = {
  async sendOtp(email: string, code: string, name: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #38bdf8; margin: 0; font-size: 22px;">Smart Research Hub</h1>
          <p style="color: #94a3b8; margin: 4px 0 0 0; font-size: 13px;">Academic R&D Progress Tracking</p>
        </div>
        <h2 style="color: #1e293b; margin-top: 0; font-size: 18px;">Verification Code</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">Hello <strong>${name}</strong>,</p>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">Your 6-digit verification code for Smart Research Hub is:</p>
        <div style="background-color: #f1f5f9; padding: 18px; border-radius: 8px; text-align: center; margin: 24px 0; border: 1px dashed #cbd5e1;">
          <span style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #0284c7; font-family: monospace;">${code}</span>
        </div>
        <p style="color: #64748b; font-size: 13px;">This code expires in 10 minutes.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">&copy; 2026 Smart Research Hub. All rights reserved.</p>
      </div>
    `;
    return sendMail(email, `[${mailConfig.fromName}] Verification Code: ${code}`, html);
  },

  async sendPasswordReset(email: string, code: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #38bdf8; margin: 0; font-size: 22px;">Smart Research Hub</h1>
          <p style="color: #94a3b8; margin: 4px 0 0 0; font-size: 13px;">Password Reset Request</p>
        </div>
        <h2 style="color: #1e293b; margin-top: 0; font-size: 18px;">Password Reset Code</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">We received a request to reset your password. Use the verification code below:</p>
        <div style="background-color: #f1f5f9; padding: 18px; border-radius: 8px; text-align: center; margin: 24px 0; border: 1px dashed #cbd5e1;">
          <span style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #2563eb; font-family: monospace;">${code}</span>
        </div>
        <p style="color: #64748b; font-size: 13px;">This code will expire in 10 minutes. If you did not request this, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">&copy; 2026 Smart Research Hub.</p>
      </div>
    `;
    return sendMail(email, `[${mailConfig.fromName}] Password Reset Code: ${code}`, html);
  },
};
