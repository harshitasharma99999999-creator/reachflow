// Contacts management page with CSV import, tag filter, add/edit/delete
import { useState, useRef } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { Table, Thead, Th, Tbody, Tr, Td, EmptyRow } from '@/components/ui/Table';
import { useContacts } from '@/hooks/useContacts';
import {
  PlusIcon,
  ArrowUpTrayIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

const emptyForm = { name: '', email: '', phone: '', tags: '' };

export default function ContactsPage() {
  const { contacts, loading, add, update, remove, bulkAdd } = useContacts();
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const fileRef = useRef();

  // Collect all unique tags from contacts
  const allTags = [...new Set(contacts.flatMap((c) => (c.tags || '').split(',').map((t) => t.trim()).filter(Boolean)))];

  // Filtered contacts
  const filtered = contacts.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.phone?.includes(q);
    const matchTag = !tagFilter || (c.tags || '').toLowerCase().includes(tagFilter.toLowerCase());
    return matchSearch && matchTag;
  });

  const openAdd = () => { setEditContact(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (c) => { setEditContact(c); setForm({ name: c.name, email: c.email, phone: c.phone || '', tags: c.tags || '' }); setModalOpen(true); };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) { toast.error('Name and email are required.'); return; }
    setSaving(true);
    try {
      if (editContact) {
        await update(editContact.id, form);
        toast.success('Contact updated');
      } else {
        await add(form);
        toast.success('Contact added');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(`Failed to save: ${err?.message || 'Permission denied'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this contact?')) return;
    setDeleting(id);
    try {
      await remove(id);
      toast.success('Contact deleted');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  // Parse rows from either CSV or Excel into contacts
  const processRows = async (rows) => {
    const imported = rows.map((row) => ({
      name:  row.name  || row.Name  || row.NAME  || '',
      email: row.email || row.Email || row.EMAIL || '',
      phone: String(row.phone || row.Phone || row.PHONE || ''),
      tags:  row.tags  || row.Tags  || row.TAGS  || 'lead',
    })).filter((c) => c.name && c.email);

    if (imported.length === 0) { toast.error('No valid contacts found. Make sure your file has "name" and "email" columns.'); return; }
    try {
      await bulkAdd(imported);
      toast.success(`${imported.length} contacts imported successfully!`);
    } catch (err) {
      toast.error(`Import failed: ${err?.message || 'Check Firestore rules'}`);
    }
  };

  // CSV / Excel import handler
  const handleCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();

    if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const wb = XLSX.read(ev.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        await processRows(rows);
      };
      reader.readAsArrayBuffer(file);
    } else {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async ({ data }) => processRows(data),
        error: () => toast.error('Failed to parse CSV'),
      });
    }
    e.target.value = '';
  };

  return (
    <DashboardLayout title="Contacts">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-sm text-gray-500">{contacts.length} contacts total</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="file" accept=".csv,.xlsx,.xls" ref={fileRef} onChange={handleCSV} className="hidden" />
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
            <ArrowUpTrayIcon className="w-4 h-4" />
            Import CSV / Excel
          </Button>
          <Button size="sm" onClick={openAdd}>
            <PlusIcon className="w-4 h-4" />
            Add Contact
          </Button>
        </div>
      </div>

      {/* Search & tag filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            placeholder="Search by name, email, or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {allTags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <TagIcon className="w-4 h-4 text-gray-400" />
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setTagFilter(tagFilter === tag ? '' : tag)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium ring-1 transition-colors ${
                  tagFilter === tag
                    ? 'bg-violet-600 text-white ring-violet-600'
                    : 'bg-gray-100 text-gray-600 ring-gray-200 hover:bg-gray-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Contacts table */}
      <Card padding={false}>
        <Table>
          <Thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Phone</Th>
              <Th>Tags</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </Thead>
          <Tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Tr key={i}>
                  {Array.from({ length: 5 }).map((__, j) => (
                    <Td key={j}><div className="h-4 bg-gray-100 rounded animate-pulse" /></Td>
                  ))}
                </Tr>
              ))
            ) : filtered.length === 0 ? (
              <EmptyRow cols={5} message="No contacts found. Import CSV or add manually." />
            ) : (
              filtered.map((c) => (
                <Tr key={c.id}>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                        {c.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900">{c.name}</span>
                    </div>
                  </Td>
                  <Td>{c.email}</Td>
                  <Td>{c.phone || <span className="text-gray-300">—</span>}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {(c.tags || '').split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                        <Badge key={tag} label={tag} variant="violet" />
                      ))}
                    </div>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        disabled={deleting === c.id}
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

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editContact ? 'Edit Contact' : 'Add Contact'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full name" placeholder="Jane Doe" value={form.name} onChange={set('name')} required />
          <Input label="Email address" type="email" placeholder="jane@company.com" value={form.email} onChange={set('email')} required />
          <Input label="Phone number" type="tel" placeholder="+1 555 000 0000" value={form.phone} onChange={set('phone')} />
          <Input label="Tags (comma-separated)" placeholder="lead, vip, prospect" value={form.tags} onChange={set('tags')} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editContact ? 'Save changes' : 'Add contact'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
