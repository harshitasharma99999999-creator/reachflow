// Campaign builder & list page
import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card, { CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { Table, Thead, Th, Tbody, Tr, Td, EmptyRow } from '@/components/ui/Table';
import { useAuth } from '@/hooks/useAuth';
import { getCampaigns, addCampaign, deleteCampaign, updateCampaign } from '@/lib/firestore';
import { getContacts, getTemplates } from '@/lib/firestore';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { sendBulkWhatsApp, interpolate } from '@/services/whatsappService';
import {
  PlusIcon,
  TrashIcon,
  PlayIcon,
  MegaphoneIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  UserPlusIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const STEPS = ['Details', 'Team', 'Audience', 'Template', 'Review'];

export default function CampaignsPage() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [launching, setLaunching] = useState(null);

  // Campaign form state
  const [form, setForm] = useState({
    name: '',
    channel: 'email',
    templateId: '',
    contactIds: [],
    scheduledAt: '',
    sendNow: true,
    teamMembers: [],
  });
  const [memberInput, setMemberInput] = useState({ name: '', email: '' });

  const fetchAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [c, co, t] = await Promise.all([
        getCampaigns(user.uid),
        getContacts(user.uid),
        getTemplates(user.uid),
      ]);
      setCampaigns(c);
      setContacts(co);
      setTemplates(t);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleContact = (id) =>
    setForm((f) => ({
      ...f,
      contactIds: f.contactIds.includes(id)
        ? f.contactIds.filter((c) => c !== id)
        : [...f.contactIds, id],
    }));

  const selectAll = () =>
    setForm((f) => ({
      ...f,
      contactIds: f.contactIds.length === contacts.length ? [] : contacts.map((c) => c.id),
    }));

  const addMember = () => {
    if (!memberInput.name || !memberInput.email) { toast.error('Enter name and email.'); return; }
    if (form.teamMembers.some((m) => m.email === memberInput.email)) { toast.error('Already added.'); return; }
    setForm((f) => ({ ...f, teamMembers: [...f.teamMembers, { ...memberInput }] }));
    setMemberInput({ name: '', email: '' });
  };

  const removeMember = (email) =>
    setForm((f) => ({ ...f, teamMembers: f.teamMembers.filter((m) => m.email !== email) }));

  const openCreate = () => {
    setForm({ name: '', channel: 'email', templateId: '', contactIds: [], scheduledAt: '', sendNow: true, teamMembers: [] });
    setMemberInput({ name: '', email: '' });
    setStep(0);
    setModalOpen(true);
  };

  const handleCreate = async () => {
    if (!form.name) { toast.error('Campaign name is required.'); return; }
    if (!form.templateId) { toast.error('Select a template.'); return; }
    if (form.contactIds.length === 0) { toast.error('Select at least one contact.'); return; }
    setSaving(true);
    try {
      const selectedTemplate = templates.find((t) => t.id === form.templateId);
      const selectedContacts = contacts.filter((c) => form.contactIds.includes(c.id));
      await addCampaign(user.uid, {
        name: form.name,
        channel: form.channel,
        templateId: form.templateId,
        templateName: selectedTemplate?.name || '',
        contactIds: form.contactIds,
        contactCount: form.contactIds.length,
        scheduledAt: form.sendNow ? null : form.scheduledAt,
        sendNow: form.sendNow,
        teamMembers: form.teamMembers,
      });
      toast.success('Campaign created!');
      setModalOpen(false);
      fetchAll();
    } catch {
      toast.error('Failed to create campaign');
    } finally {
      setSaving(false);
    }
  };

  const handleLaunch = async (campaign) => {
    if (!confirm(`Launch "${campaign.name}"? Messages will be sent now.`)) return;
    setLaunching(campaign.id);
    try {
      // Twilio & Email go through the server-side API route
      if (campaign.channel === 'twilio' || campaign.channel === 'email') {
        const res = await fetch('/api/campaigns/launch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ campaignId: campaign.id, userId: user.uid }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Launch failed');
        const { sentCount, failedCount, failReason } = data;
        if (failedCount > 0 && sentCount === 0) {
          toast.error(`All messages failed: "${failReason || 'Unknown error'}"`, { duration: 10000 });
        } else {
          toast.success(`Sent! ${sentCount} delivered, ${failedCount} failed.`);
          if (failedCount > 0) toast(`${failedCount} failed: ${failReason || 'unknown'}`, { icon: '⚠️', duration: 8000 });
        }
        fetchAll();
        return;
      }

      // WhatsApp (Meta) stays client-side
      const [settingsSnap, templateSnap] = await Promise.all([
        getDoc(doc(db, 'users', user.uid, 'settings', 'integrations')),
        getDoc(doc(db, 'users', user.uid, 'templates', campaign.templateId)),
      ]);
      const settings = settingsSnap.exists() ? settingsSnap.data() : {};
      const template  = templateSnap.exists() ? templateSnap.data() : null;
      if (!template) throw new Error('Template not found.');

      const contactSnaps = await Promise.all(
        (campaign.contactIds || []).map((id) => getDoc(doc(db, 'users', user.uid, 'contacts', id)))
      );
      const contactList = contactSnaps.filter((s) => s.exists()).map((s) => ({ id: s.id, ...s.data() }));
      if (contactList.length === 0) throw new Error('No contacts found for this campaign.');

      let sentCount = 0, failedCount = 0;

      if (campaign.channel === 'whatsapp') {
        if (!settings.whatsapp?.token || !settings.whatsapp?.phoneId) {
          throw new Error('WhatsApp not configured. Go to Settings → WhatsApp (Meta).');
        }
        const result = await sendBulkWhatsApp(settings.whatsapp, contactList, template);
        sentCount   = result.sentCount;
        failedCount = result.failedCount;

        const firstFail = result.results.find((r) => r.status === 'failed');
        const failReason = firstFail?.reason || null;

        if (failedCount > 0 && sentCount === 0) {
          await updateCampaign(user.uid, campaign.id, { status: 'failed', sentCount: 0, failedCount, failReason });
          toast.error(`All messages failed. Meta says: "${failReason || 'Unknown error'}"`, { duration: 10000 });
          fetchAll();
          return;
        } else if (failedCount > 0) {
          toast(`${failedCount} failed. Reason: ${failReason || 'unknown'}`, { icon: '⚠️', duration: 8000 });
        }
      } else {
        throw new Error(`Unknown channel: ${campaign.channel}`);
      }

      await updateCampaign(user.uid, campaign.id, { status: 'sent', sentCount, failedCount });
      toast.success(`Sent! ${sentCount} delivered, ${failedCount} failed.`);
      fetchAll();
    } catch (err) {
      toast.error(err.message || 'Launch failed');
    } finally {
      setLaunching(null);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this campaign?')) return;
    try {
      await deleteCampaign(user.uid, id);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      toast.success('Campaign deleted');
    } catch { toast.error('Failed to delete'); }
  };

  // Filtered templates by channel
  const channelTemplates = templates.filter((t) => t.channel === form.channel);

  const canNext = () => {
    if (step === 0) return !!form.name;
    if (step === 1) return true; // team is optional
    if (step === 2) return form.contactIds.length > 0;
    if (step === 3) return !!form.templateId;
    return true;
  };

  return (
    <DashboardLayout title="Campaigns">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">{campaigns.length} campaigns</p>
        <Button size="sm" onClick={openCreate}>
          <PlusIcon className="w-4 h-4" />
          New Campaign
        </Button>
      </div>

      {/* Campaigns table */}
      <Card padding={false}>
        <Table>
          <Thead>
            <tr>
              <Th>Campaign</Th>
              <Th>Channel</Th>
              <Th>Contacts</Th>
              <Th>Sent</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </Thead>
          <Tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Tr key={i}>
                  {Array.from({ length: 6 }).map((__, j) => (
                    <Td key={j}><div className="h-4 bg-gray-100 rounded animate-pulse" /></Td>
                  ))}
                </Tr>
              ))
            ) : campaigns.length === 0 ? (
              <EmptyRow cols={6} message="No campaigns yet. Create your first one!" />
            ) : (
              campaigns.map((c) => (
                <Tr key={c.id}>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <span className={`p-1.5 rounded-lg ${c.channel === 'email' ? 'bg-blue-50' : c.channel === 'twilio' ? 'bg-red-50' : 'bg-green-50'}`}>
                        {c.channel === 'email'
                          ? <EnvelopeIcon className="w-4 h-4 text-blue-600" />
                          : <ChatBubbleLeftRightIcon className={`w-4 h-4 ${c.channel === 'twilio' ? 'text-red-500' : 'text-green-600'}`} />
                        }
                      </span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{c.name}</p>
                        <p className="text-xs text-gray-400">{c.templateName}</p>
                      </div>
                    </div>
                  </Td>
                  <Td><Badge label={c.channel} /></Td>
                  <Td>{c.contactCount || 0}</Td>
                  <Td>
                    <span className="text-emerald-600 font-medium">{c.sentCount || 0}</span>
                    {c.failedCount > 0 && (
                      <span
                        className="text-red-400 ml-1 cursor-help"
                        title={c.failReason ? `Failure reason: ${c.failReason}` : 'Some messages failed'}
                      >
                        / {c.failedCount} failed
                      </span>
                    )}
                  </Td>
                  <Td><Badge label={c.status} /></Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      {c.status === 'pending' && (
                        <button
                          onClick={() => handleLaunch(c)}
                          disabled={launching === c.id}
                          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors disabled:opacity-50"
                        >
                          <PlayIcon className="w-3.5 h-3.5" />
                          {launching === c.id ? 'Sending…' : 'Launch'}
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </Td>
                </Tr>
              ))
            )}
          </Tbody>
        </Table>
      </Card>

      {/* Campaign Builder Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Campaign" size="lg">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-colors ${
                i < step ? 'bg-violet-600 text-white' : i === step ? 'bg-violet-100 text-violet-700 ring-2 ring-violet-600' : 'bg-gray-100 text-gray-400'
              }`}>
                {i < step ? <CheckCircleIcon className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs ${i === step ? 'text-violet-700 font-semibold' : 'text-gray-400'}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`h-px w-6 ${i < step ? 'bg-violet-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {/* Step 0: Details */}
        {step === 0 && (
          <div className="space-y-4">
            <Input label="Campaign name" placeholder="Q1 Email Blast" value={form.name} onChange={set('name')} required />
            <Select label="Channel" value={form.channel} onChange={set('channel')}>
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp (Meta Cloud API)</option>
              <option value="twilio">WhatsApp (Twilio) ✅ Recommended</option>
            </Select>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="sendNow"
                checked={form.sendNow}
                onChange={(e) => setForm((f) => ({ ...f, sendNow: e.target.checked }))}
                className="accent-violet-600"
              />
              <label htmlFor="sendNow" className="text-sm text-gray-700">Send immediately after launch</label>
            </div>
            {!form.sendNow && (
              <Input label="Schedule date & time" type="datetime-local" value={form.scheduledAt} onChange={set('scheduledAt')} />
            )}
          </div>
        )}

        {/* Step 1: Team */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Add team members who are collaborating on this campaign. (Optional)
            </p>
            {/* Add member inputs */}
            <div className="flex gap-2">
              <input
                placeholder="Full name"
                value={memberInput.name}
                onChange={(e) => setMemberInput((p) => ({ ...p, name: e.target.value }))}
                className="flex-1 px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-violet-500"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
              />
              <input
                placeholder="Email address"
                type="email"
                value={memberInput.email}
                onChange={(e) => setMemberInput((p) => ({ ...p, email: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && addMember()}
                className="flex-1 px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-violet-500"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
              />
              <button
                onClick={addMember}
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors whitespace-nowrap"
              >
                <UserPlusIcon className="w-4 h-4" />
                Add
              </button>
            </div>

            {/* Team member list */}
            {form.teamMembers.length === 0 ? (
              <div className="text-center py-8 rounded-xl border-2 border-dashed" style={{ borderColor: 'var(--border)' }}>
                <UserPlusIcon className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No team members added yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {form.teamMembers.map((m) => (
                  <div
                    key={m.email}
                    className="flex items-center gap-3 p-3 rounded-xl border"
                    style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                      {m.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{m.name}</p>
                      <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{m.email}</p>
                    </div>
                    <button
                      onClick={() => removeMember(m.email)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Audience */}
        {step === 2 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Select contacts ({form.contactIds.length} selected)</p>
              <button onClick={selectAll} className="text-xs text-violet-600 hover:underline">
                {form.contactIds.length === contacts.length ? 'Deselect all' : 'Select all'}
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1.5 border border-gray-100 rounded-lg p-2">
              {contacts.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">No contacts. Add some first.</p>
              ) : (
                contacts.map((c) => (
                  <label
                    key={c.id}
                    className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors ${
                      form.contactIds.includes(c.id) ? 'bg-violet-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.contactIds.includes(c.id)}
                      onChange={() => toggleContact(c.id)}
                      className="accent-violet-600"
                    />
                    <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                      {c.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.email}</p>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>
        )}

        {/* Step 3: Template */}
        {step === 3 && (
          <div className="space-y-3">
            {channelTemplates.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No {form.channel} templates found. Create one first.</p>
            ) : (
              channelTemplates.map((t) => (
                <label
                  key={t.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    form.templateId === t.id ? 'border-violet-600 bg-violet-50' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="template"
                    value={t.id}
                    checked={form.templateId === t.id}
                    onChange={() => setForm((f) => ({ ...f, templateId: t.id }))}
                    className="accent-violet-600 mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.name}</p>
                    {t.subject && <p className="text-xs text-gray-500 mt-0.5">Subject: {t.subject}</p>}
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{t.body}</p>
                  </div>
                </label>
              ))
            )}
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--surface-2, var(--surface))', border: '1px solid var(--border)' }}>
              {[
                { label: 'Campaign', value: form.name },
                { label: 'Channel', value: form.channel },
                { label: 'Team members', value: form.teamMembers.length > 0 ? form.teamMembers.map((m) => m.name).join(', ') : 'None' },
                { label: 'Contacts', value: `${form.contactIds.length} selected` },
                { label: 'Template', value: templates.find((t) => t.id === form.templateId)?.name || '—' },
                { label: 'Send', value: form.sendNow ? 'Immediately on launch' : `Scheduled: ${form.scheduledAt}` },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</span>
                  <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>{value}</span>
                </div>
              ))}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Click &quot;Create Campaign&quot; to save. Use the Launch button to start sending.
            </p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-6">
          {step > 0 && (
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setStep((s) => s - 1)}>Back</Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button type="button" className="flex-1" disabled={!canNext()} onClick={() => setStep((s) => s + 1)}>Next</Button>
          ) : (
            <Button type="button" className="flex-1" loading={saving} onClick={handleCreate}>Create Campaign</Button>
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
