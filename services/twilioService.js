/**
 * Twilio WhatsApp Service — sends messages via Twilio's Messaging API.
 * Runs server-side only (in Next.js API routes).
 *
 * Docs: https://www.twilio.com/docs/whatsapp/api
 */

/**
 * Replace {{variable}} tokens with contact field values.
 */
export function interpolateTwilio(template, contact) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return contact[key] || contact[key.toLowerCase()] || `{{${key}}}`;
  });
}

/**
 * Send a single WhatsApp message via Twilio.
 *
 * @param {Object} twilioConfig  - { accountSid, authToken, fromNumber }
 * @param {string} to            - Recipient phone (E.164, e.g. +919876543210)
 * @param {string} text          - Message body
 * @returns {{ ok, reason }}
 */
export async function sendTwilioWhatsApp(twilioConfig, to, text) {
  const { accountSid, authToken, fromNumber } = twilioConfig;
  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;

  // Ensure phone has + prefix and whatsapp: prefix
  const phone = to.replace(/[\s\-()]/g, '');
  const toFormatted = `whatsapp:${phone.startsWith('+') ? phone : '+' + phone}`;
  const fromFormatted = `whatsapp:${fromNumber.startsWith('+') ? fromNumber : '+' + fromNumber}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        From: fromFormatted,
        To: toFormatted,
        Body: text,
      }).toString(),
    });

    const data = await res.json();

    if (!res.ok || data.status === 'failed' || data.error_code) {
      const reason = data.message || data.error_message || JSON.stringify(data);
      console.error(`[twilioService] Error for ${toFormatted}:`, reason);
      return { ok: false, reason };
    }

    return { ok: true };
  } catch (err) {
    console.error(`[twilioService] Network error for ${toFormatted}:`, err.message);
    return { ok: false, reason: err.message };
  }
}

/**
 * Send WhatsApp messages to a list of contacts via Twilio.
 */
export async function sendBulkTwilio(twilioConfig, contacts, template) {
  let sentCount = 0;
  let failedCount = 0;
  const results = [];

  for (const contact of contacts) {
    if (!contact.phone) {
      failedCount++;
      results.push({ contactId: contact.id, status: 'failed', reason: 'No phone number' });
      continue;
    }

    const text = interpolateTwilio(template.body, contact);
    const result = await sendTwilioWhatsApp(twilioConfig, contact.phone, text);

    if (result.ok) {
      sentCount++;
      results.push({ contactId: contact.id, phone: contact.phone, status: 'sent' });
    } else {
      failedCount++;
      results.push({ contactId: contact.id, phone: contact.phone, status: 'failed', reason: result.reason });
    }

    // Twilio rate limit: ~1 msg/sec on free tier
    await new Promise((r) => setTimeout(r, 300));
  }

  return { sentCount, failedCount, results };
}
