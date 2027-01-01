import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { ITechnicianProfile } from '../models/TechnicianProfile';

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTransporter() {
  if (!env.smtpUser || !env.smtpPass) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
}

export async function sendTechnicianApprovalEmail(
  profile: ITechnicianProfile,
  technicianEmail: string
): Promise<{ sent: boolean; reason?: string }> {
  const recipient = env.adminNotificationEmail?.trim();
  if (!recipient) {
    return { sent: false, reason: 'ADMIN_NOTIFICATION_EMAIL / ADMIN_EMAIL not configured' };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.log(
      `[email] SMTP not configured (set SMTP_USER and SMTP_PASS in backend/.env). Skipped approval alert to ${recipient} for "${profile.shopName}".`
    );
    return { sent: false, reason: 'SMTP not configured' };
  }

  const adminUrl = `${env.clientUrl.split(',')[0].trim()}/admin/dashboard`;
  const fromAddress = env.smtpFrom || `FixMate <${env.smtpUser}>`;

  const subject = `FixMate Approval Required: ${profile.shopName} (${profile.area}, Bengaluru)`;
  const text = [
    `A new independent laptop repair shop registered on FixMate and is waiting for your approval.`,
    ``,
    `Shop Name: ${profile.shopName}`,
    `Owner / Technician: ${profile.ownerName}`,
    `Email: ${technicianEmail}`,
    `Phone: ${profile.contactPhone}`,
    `Area: ${profile.area}, ${profile.city}`,
    `Address: ${profile.shopAddress}`,
    `Experience: ${profile.experienceYears} years`,
    `Brands: ${profile.supportedBrands.join(', ')}`,
    `Specialisations: ${profile.specialisations.join(', ')}`,
    profile.businessRegistrationNumber ? `GST / Reg No.: ${profile.businessRegistrationNumber}` : '',
    profile.identityVerificationNote ? `Verification Note: ${profile.identityVerificationNote}` : '',
    ``,
    `Review and approve in the Admin Dashboard: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0A1628; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0F1F3A; padding: 20px 24px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 18px;">FixMate — New Technician Approval Request</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #cbd5e1;">Bengaluru Pilot • Repair Now. Pay Later.</p>
      </div>
      <div style="padding: 24px; font-size: 14px; line-height: 1.6;">
        <p style="margin-top: 0;">A new laptop repair shop has registered and is currently <strong>pending admin verification</strong>:</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 16px 0;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 150px;">Shop Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(profile.shopName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Owner Name</td><td style="padding: 6px 0;">${escapeHtml(profile.ownerName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;">${escapeHtml(technicianEmail)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Phone</td><td style="padding: 6px 0;">${escapeHtml(profile.contactPhone)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Location</td><td style="padding: 6px 0;">${escapeHtml(profile.area)}, ${escapeHtml(profile.city)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Address</td><td style="padding: 6px 0;">${escapeHtml(profile.shopAddress)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Experience</td><td style="padding: 6px 0;">${escapeHtml(String(profile.experienceYears))} years</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Brands</td><td style="padding: 6px 0;">${escapeHtml(profile.supportedBrands.join(', '))}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Specialisations</td><td style="padding: 6px 0;">${escapeHtml(profile.specialisations.join(', '))}</td></tr>
          ${
            profile.businessRegistrationNumber
              ? `<tr><td style="padding: 6px 0; color: #64748b;">GST / Reg No.</td><td style="padding: 6px 0;">${escapeHtml(profile.businessRegistrationNumber)}</td></tr>`
              : ''
          }
          ${
            profile.identityVerificationNote
              ? `<tr><td style="padding: 6px 0; color: #64748b;">Verification Note</td><td style="padding: 6px 0;">${escapeHtml(profile.identityVerificationNote)}</td></tr>`
              : ''
          }
        </table>
        <a href="${escapeHtml(adminUrl)}" style="display: inline-block; background: #2563EB; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 22px; border-radius: 10px; margin-top: 8px;">
          Review &amp; Approve in Admin Dashboard
        </a>
        <p style="margin-top: 20px; font-size: 12px; color: #64748b;">
          Only admin-approved technicians appear publicly on FixMate.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: fromAddress,
    to: recipient,
    subject,
    text,
    html,
  });

  console.log(`[email] Sent technician approval notification to ${recipient} for "${profile.shopName}".`);
  return { sent: true };
}
