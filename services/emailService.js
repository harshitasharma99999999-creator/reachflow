/**
 * Email Service — sends personalized emails via SMTP (Nodemailer).
 *
 * This module is a server-side only service (used in API routes).
 * It reads SMTP credentials from the user's stored settings in Firestore.
 */

import nodemailer from 'nodemailer';

/**
 * Replace {{variable}} tokens in a string with contact field values.
 * Falls back to the original token if no match is found.
 */
export function interpolate(template, contact) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return contact[key] || contact[key.toLowerCase()] || `{{${key}}}`;
  });
}

/**
 * Create a Nodemailer transporter from stored SMTP settings.
 * @param {Object} smtpConfig - { host, port, user, pass, from }
 */
function createTransporter(smtpConfig) {
  return nodemailer.createTransport({
    host: smtpConfig.host,
    port: parseInt(smtpConfig.port, 10) || 587,
    secure: parseInt(smtpConfig.port, 10) === 465,
    auth: {
      user: smtpConfig.user,
      pass: smtpConfig.pass,
    },
  });
}

/**
 * Send a single personalized email to one contact.
 *
 * @param {Object} smtpConfig   - User's SMTP configuration
 * @param {Object} contact      - Contact object { name, email, ... }
 * @param {Object} template     - Template object { subject, body }
 * @returns {Promise<boolean>}  - true if sent, false if failed
 */
export async function sendEmail(smtpConfig, contact, template) {
  const transporter = createTransporter(smtpConfig);

  const subject = interpolate(template.subject || 'Hello', contact);
  const text = interpolate(template.body, contact);

  try {
    await transporter.sendMail({
      from: smtpConfig.from || smtpConfig.user,
      to: contact.email,
      subject,
      text,
      // Simple HTML: wrap lines in <p> tags for a clean look
      html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;line-height:1.6;">
        ${text.split('\n').map((line) => line.trim() ? `<p style="margin:0 0 12px">${line}</p>` : '').join('')}
      </div>`,
    });
    return true;
  } catch (err) {
    console.error(`[emailService] Failed to send to ${contact.email}:`, err.message);
    return false;
  }
}

/**
 * Send emails to a list of contacts.
 *
 * @param {Object} smtpConfig
 * @param {Array}  contacts       - Array of contact objects
 * @param {Object} template
 * @returns {{ sentCount, failedCount, results }}
 */
export async function sendBulkEmails(smtpConfig, contacts, template) {
  let sentCount = 0;
  let failedCount = 0;
  const results = [];

  for (const contact of contacts) {
    const success = await sendEmail(smtpConfig, contact, template);
    if (success) {
      sentCount++;
      results.push({ contactId: contact.id, email: contact.email, status: 'sent' });
    } else {
      failedCount++;
      results.push({ contactId: contact.id, email: contact.email, status: 'failed' });
    }
    // Small delay to avoid rate limits
    await new Promise((r) => setTimeout(r, 150));
  }

  return { sentCount, failedCount, results };
}
