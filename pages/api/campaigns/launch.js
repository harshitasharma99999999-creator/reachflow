/**
 * API Route: POST /api/campaigns/launch
 * Handles campaign sending server-side (supports Twilio WhatsApp + Email).
 */

import { sendBulkEmails } from '@/services/emailService';
import { sendBulkWhatsApp } from '@/services/whatsappService';
import { sendBulkTwilio } from '@/services/twilioService';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

function getAdminDb() {
  if (getApps().length === 0) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }
  return getFirestore();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { campaignId, userId } = req.body;
  if (!campaignId || !userId) {
    return res.status(400).json({ error: 'campaignId and userId are required' });
  }

  try {
    const db = getAdminDb();

    const [campaignSnap, settingsSnap] = await Promise.all([
      db.doc(`users/${userId}/campaigns/${campaignId}`).get(),
      db.doc(`users/${userId}/settings/integrations`).get(),
    ]);

    if (!campaignSnap.exists) return res.status(404).json({ error: 'Campaign not found' });

    const campaign = campaignSnap.data();
    const settings = settingsSnap.exists ? settingsSnap.data() : {};

    const templateSnap = await db.doc(`users/${userId}/templates/${campaign.templateId}`).get();
    if (!templateSnap.exists) return res.status(404).json({ error: 'Template not found' });
    const template = templateSnap.data();

    const contactSnaps = await Promise.all(
      (campaign.contactIds || []).map((id) => db.doc(`users/${userId}/contacts/${id}`).get())
    );
    const contacts = contactSnaps.filter((s) => s.exists).map((s) => ({ id: s.id, ...s.data() }));
    if (contacts.length === 0) return res.status(400).json({ error: 'No valid contacts found' });

    let result = { sentCount: 0, failedCount: contacts.length, results: [] };

    if (campaign.channel === 'twilio') {
      if (!settings.twilio?.accountSid || !settings.twilio?.authToken || !settings.twilio?.fromNumber) {
        return res.status(400).json({ error: 'Twilio not configured. Go to Settings → Twilio WhatsApp.' });
      }
      result = await sendBulkTwilio(settings.twilio, contacts, template);

    } else if (campaign.channel === 'email') {
      if (!settings.smtp?.host) {
        return res.status(400).json({ error: 'SMTP not configured. Go to Settings → Email.' });
      }
      result = await sendBulkEmails(settings.smtp, contacts, template);

    } else if (campaign.channel === 'whatsapp') {
      if (!settings.whatsapp?.token || !settings.whatsapp?.phoneId) {
        return res.status(400).json({ error: 'WhatsApp not configured. Go to Settings → WhatsApp.' });
      }
      result = await sendBulkWhatsApp(settings.whatsapp, contacts, template);

    } else {
      return res.status(400).json({ error: `Unknown channel: ${campaign.channel}` });
    }

    // Update campaign status in Firestore
    const firstFail = result.results?.find((r) => r.status === 'failed');
    const failReason = firstFail?.reason || null;
    const status = result.sentCount > 0 ? 'sent' : 'failed';
    await db.doc(`users/${userId}/campaigns/${campaignId}`).update({
      status,
      sentCount: result.sentCount,
      failedCount: result.failedCount,
      ...(failReason && { failReason }),
    });

    return res.status(200).json({
      success: true,
      sentCount: result.sentCount,
      failedCount: result.failedCount,
      failReason,
    });
  } catch (err) {
    console.error('[/api/campaigns/launch] Error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
