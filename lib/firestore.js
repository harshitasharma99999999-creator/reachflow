// Firestore data access helpers
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── Contacts ────────────────────────────────────────────────────────────────

export const addContact = async (userId, contact) => {
  return addDoc(collection(db, 'users', userId, 'contacts'), {
    ...contact,
    createdAt: serverTimestamp(),
  });
};

export const getContacts = async (userId) => {
  const q = query(
    collection(db, 'users', userId, 'contacts'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateContact = async (userId, contactId, data) => {
  return updateDoc(doc(db, 'users', userId, 'contacts', contactId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteContact = async (userId, contactId) => {
  return deleteDoc(doc(db, 'users', userId, 'contacts', contactId));
};

export const bulkAddContacts = async (userId, contacts) => {
  const batch = writeBatch(db);
  contacts.forEach((contact) => {
    const ref = doc(collection(db, 'users', userId, 'contacts'));
    batch.set(ref, { ...contact, createdAt: serverTimestamp() });
  });
  return batch.commit();
};

// ─── Templates ───────────────────────────────────────────────────────────────

export const addTemplate = async (userId, template) => {
  return addDoc(collection(db, 'users', userId, 'templates'), {
    ...template,
    createdAt: serverTimestamp(),
  });
};

export const getTemplates = async (userId) => {
  const q = query(
    collection(db, 'users', userId, 'templates'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateTemplate = async (userId, templateId, data) => {
  return updateDoc(doc(db, 'users', userId, 'templates', templateId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteTemplate = async (userId, templateId) => {
  return deleteDoc(doc(db, 'users', userId, 'templates', templateId));
};

// ─── Campaigns ───────────────────────────────────────────────────────────────

export const addCampaign = async (userId, campaign) => {
  return addDoc(collection(db, 'users', userId, 'campaigns'), {
    ...campaign,
    status: 'pending',
    sentCount: 0,
    failedCount: 0,
    createdAt: serverTimestamp(),
  });
};

export const getCampaigns = async (userId) => {
  const q = query(
    collection(db, 'users', userId, 'campaigns'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateCampaign = async (userId, campaignId, data) => {
  return updateDoc(doc(db, 'users', userId, 'campaigns', campaignId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteCampaign = async (userId, campaignId) => {
  return deleteDoc(doc(db, 'users', userId, 'campaigns', campaignId));
};

// ─── Analytics ───────────────────────────────────────────────────────────────

export const getAnalytics = async (userId) => {
  const [contacts, campaigns, templates] = await Promise.all([
    getDocs(collection(db, 'users', userId, 'contacts')),
    getDocs(collection(db, 'users', userId, 'campaigns')),
    getDocs(collection(db, 'users', userId, 'templates')),
  ]);

  const campaignData = campaigns.docs.map((d) => ({ id: d.id, ...d.data() }));

  const totalSent = campaignData.reduce((sum, c) => sum + (c.sentCount || 0), 0);
  const totalFailed = campaignData.reduce((sum, c) => sum + (c.failedCount || 0), 0);
  const emailCampaigns = campaignData.filter((c) => c.channel === 'email');
  const whatsappCampaigns = campaignData.filter((c) => c.channel === 'whatsapp');

  return {
    totalContacts: contacts.size,
    totalCampaigns: campaigns.size,
    totalTemplates: templates.size,
    totalSent,
    totalFailed,
    successRate: totalSent > 0 ? Math.round(((totalSent - totalFailed) / totalSent) * 100) : 0,
    emailCampaigns: emailCampaigns.length,
    whatsappCampaigns: whatsappCampaigns.length,
    campaigns: campaignData,
  };
};
