// Message Templates page – create, preview, edit, delete templates
import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card, { CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { getTemplates, addTemplate, updateTemplate, deleteTemplate } from '@/lib/firestore';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const emptyForm = { name: '', channel: 'email', subject: '', body: '' };

// Replace {{variable}} tokens with sample values for preview
const previewText = (text) =>
  text
    .replace(/\{\{name\}\}/gi, 'Jane Doe')
    .replace(/\{\{company\}\}/gi, 'Acme Corp')
    .replace(/\{\{email\}\}/gi, 'jane@acme.com')
    .replace(/\{\{phone\}\}/gi, '+1 555 000 0000');

export default function TemplatesPage() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editTpl, setEditTpl] = useState(null);
  const [previewTpl, setPreviewTpl] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchTemplates = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getTemplates(user.uid);
      setTemplates(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const openAdd = () => { setEditTpl(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (t) => { setEditTpl(t); setForm({ name: t.name, channel: t.channel, subject: t.subject || '', body: t.body }); setModalOpen(true); };
  const openPreview = (t) => { setPreviewTpl(t); setPreviewOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.body) { toast.error('Name and body are required.'); return; }
    if (form.channel === 'email' && !form.subject) { toast.error('Email templates need a subject.'); return; }
    setSaving(true);
    try {
      if (editTpl) {
        await updateTemplate(user.uid, editTpl.id, form);
        toast.success('Template updated');
      } else {
        await addTemplate(user.uid, form);
        toast.success('Template created');
      }
      setModalOpen(false);
      fetchTemplates();
    } catch {
      toast.error('Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this template?')) return;
    try {
      await deleteTemplate(user.uid, id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      toast.success('Template deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <DashboardLayout title="Templates">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">{templates.length} templates</p>
        <Button size="sm" onClick={openAdd}>
          <PlusIcon className="w-4 h-4" />
          New Template
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-44 bg-white rounded-xl animate-pulse border border-gray-100" />)}
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-20">
          <DocumentTextIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No templates yet. Create your first one.</p>
          <Button onClick={openAdd}>
            <PlusIcon className="w-4 h-4" />
            Create Template
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((t) => (
            <Card key={t.id} className="flex flex-col hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`p-2 rounded-lg ${t.channel === 'email' ? 'bg-blue-50' : 'bg-green-50'}`}>
                    {t.channel === 'email'
                      ? <EnvelopeIcon className="w-4 h-4 text-blue-600" />
                      : <ChatBubbleLeftRightIcon className="w-4 h-4 text-green-600" />
                    }
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{t.name}</p>
                    <Badge label={t.channel} />
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => openPreview(t)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                    <EyeIcon className="w-4 h-4" />
                  </button>
                  <button onClick={() => openEdit(t)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(t.id)} className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {t.subject && (
                <p className="text-xs font-medium text-gray-500 mb-1">Subject: {t.subject}</p>
              )}
              <p className="text-sm text-gray-400 line-clamp-3 flex-1">{t.body}</p>
              <div className="mt-3 pt-3 border-t border-gray-50 flex flex-wrap gap-1">
                {(t.body.match(/\{\{[^}]+\}\}/g) || []).map((v) => (
                  <span key={v} className="text-xs bg-violet-50 text-violet-600 px-1.5 py-0.5 rounded font-mono">{v}</span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTpl ? 'Edit Template' : 'New Template'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Template name" placeholder="Q1 Outreach Email" value={form.name} onChange={set('name')} required />
            <Select label="Channel" value={form.channel} onChange={set('channel')}>
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
            </Select>
          </div>
          {form.channel === 'email' && (
            <Input label="Subject line" placeholder="Hey {{name}}, quick question…" value={form.subject} onChange={set('subject')} />
          )}
          <Textarea
            label="Message body"
            placeholder={`Hi {{name}},\n\nI wanted to reach out about…\n\nBest,\n[Your name]`}
            value={form.body}
            onChange={set('body')}
            rows={8}
            required
          />
          <p className="text-xs text-gray-400">
            Use variables: <code className="bg-gray-100 px-1 rounded">{'{{name}}'}</code>,{' '}
            <code className="bg-gray-100 px-1 rounded">{'{{company}}'}</code>,{' '}
            <code className="bg-gray-100 px-1 rounded">{'{{email}}'}</code>
          </p>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editTpl ? 'Save changes' : 'Create template'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title="Template Preview" size="lg">
        {previewTpl && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Badge label={previewTpl.channel} />
              <span className="text-sm text-gray-500">Preview with sample data</span>
            </div>
            {previewTpl.subject && (
              <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Subject</p>
                <p className="text-sm font-medium text-gray-900">{previewText(previewTpl.subject)}</p>
              </div>
            )}
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-400 mb-2">Body</p>
              <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                {previewText(previewTpl.body)}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
