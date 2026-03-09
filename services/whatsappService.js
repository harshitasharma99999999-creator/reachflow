/**
 * WhatsApp Service — sends messages via Meta WhatsApp Cloud API.
 *
 * Docs: https://developers.facebook.com/docs/whatsapp/cloud-api/messages
 *
 * This service is server-side only (used in API routes).
 */

const WA_API_BASE = 'https://graph.facebook.com';

/**
 * Replace {{variable}} tokens in a message with contact field values.
 */
export function interpolate(template, contact) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return contact[key] || contact[key.toLowerCase()] || `{{${key}}}`;
  });
}

/**
 * Send a single WhatsApp text message to a phone number.
 *
 * @param {Object} waConfig     - { token, phoneId, apiVersion }
 * @param {string} to           - Recipient's phone number (E.164 format, e.g. +15550001234)
 * @param {string} text         - Message text (already interpolated)
 * @returns {Promise<boolean>}
 */
export async function sendWhatsAppMessage(waConfig, to, text) {
  const { token, phoneId, apiVersion = 'v18.0' } = waConfig;
  const url = `${WA_API_BASE}/${apiVersion}/${phoneId}/messages`;

  // Sanitize phone number: strip spaces, dashes, parentheses
  const phone = to.replace(/[\s\-()]/g, '');

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phone,
        type: 'text',
        text: { preview_url: false, body: text },
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      const metaMsg = err?.error?.message || JSON.stringify(err);
      console.error(`[whatsappService] API error for ${phone}:`, metaMsg);
      return { ok: false, reason: metaMsg };
    }
    return { ok: true };
  } catch (err) {
    console.error(`[whatsappService] Network error for ${phone}:`, err.message);
    return { ok: false, reason: err.message };
  }
}

/**
 * Send WhatsApp messages to a list of contacts using a template body.
 *
 * @param {Object} waConfig
 * @param {Array}  contacts   - Contact objects with .phone field
 * @param {Object} template   - Template object with .body
 * @returns {{ sentCount, failedCount, results }}
 */
export async function sendBulkWhatsApp(waConfig, contacts, template) {
  let sentCount = 0;
  let failedCount = 0;
  const results = [];

  for (const contact of contacts) {
    if (!contact.phone) {
      failedCount++;
      results.push({ contactId: contact.id, status: 'failed', reason: 'No phone number' });
      continue;
    }

    const text = interpolate(template.body, contact);
    const result = await sendWhatsAppMessage(waConfig, contact.phone, text);

    if (result.ok) {
      sentCount++;
      results.push({ contactId: contact.id, phone: contact.phone, status: 'sent' });
    } else {
      failedCount++;
      results.push({ contactId: contact.id, phone: contact.phone, status: 'failed', reason: result.reason });
    }

    // Respect WhatsApp Cloud API rate limits (~80 msg/sec on free tier)
    await new Promise((r) => setTimeout(r, 200));
  }

  return { sentCount, failedCount, results };
}
