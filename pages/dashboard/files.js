/**
 * Files — upload any file via Cloudinary free tier (no Firebase Storage / Blaze needed).
 * File metadata is saved in Firestore. Cloudinary free = 25 GB, no credit card.
 *
 * Setup (2 min):
 *  1. cloudinary.com → free sign up
 *  2. Settings → Upload → Upload presets → Add → "Unsigned" → Save
 *  3. Add to .env.local:
 *       NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
 *       NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_preset
 *  4. npm run build && firebase deploy --only hosting
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import {
  collection, addDoc, getDocs, deleteDoc,
  doc, orderBy, query, serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  ArrowUpTrayIcon, TrashIcon, ArrowDownTrayIcon,
  ClipboardDocumentIcon, MagnifyingGlassIcon,
  FolderOpenIcon, XMarkIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const CLOUD_NAME    = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const UPLOAD_URL    = CLOUD_NAME
  ? `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload`
  : null;

// ── File-type detection ────────────────────────────────────────────────────
const EXT_MAP = {
  jpg:'image',jpeg:'image',png:'image',gif:'image',webp:'image',
  svg:'image',bmp:'image',avif:'image',ico:'image',
  mp4:'video',mov:'video',avi:'video',mkv:'video',webm:'video',
  mp3:'audio',wav:'audio',ogg:'audio',flac:'audio',aac:'audio',m4a:'audio',
  pdf:'pdf',doc:'word',docx:'word',xls:'excel',xlsx:'excel',
  ppt:'ppt',pptx:'ppt',txt:'text',md:'text',csv:'csv',
  js:'code',ts:'code',jsx:'code',tsx:'code',py:'code',
  html:'code',css:'code',json:'code',sh:'code',
  zip:'archive',rar:'archive',tar:'archive',gz:'archive',
};
const TYPE_META = {
  image:  {emoji:'🖼️', label:'Image',   bg:'bg-pink-100',    tc:'text-pink-600'},
  video:  {emoji:'🎬', label:'Video',   bg:'bg-purple-100',  tc:'text-purple-600'},
  audio:  {emoji:'🎵', label:'Audio',   bg:'bg-cyan-100',    tc:'text-cyan-600'},
  pdf:    {emoji:'📄', label:'PDF',     bg:'bg-red-100',     tc:'text-red-600'},
  word:   {emoji:'📝', label:'Word',    bg:'bg-blue-100',    tc:'text-blue-600'},
  excel:  {emoji:'📊', label:'Excel',   bg:'bg-green-100',   tc:'text-green-600'},
  ppt:    {emoji:'📋', label:'PPT',     bg:'bg-orange-100',  tc:'text-orange-600'},
  text:   {emoji:'📃', label:'Text',    bg:'bg-gray-100',    tc:'text-gray-600'},
  csv:    {emoji:'📑', label:'CSV',     bg:'bg-emerald-100', tc:'text-emerald-600'},
  code:   {emoji:'💻', label:'Code',    bg:'bg-violet-100',  tc:'text-violet-600'},
  archive:{emoji:'📦', label:'Archive', bg:'bg-amber-100',   tc:'text-amber-600'},
  other:  {emoji:'📁', label:'File',    bg:'bg-gray-100',    tc:'text-gray-500'},
};
const getType = (n='') => EXT_MAP[n.split('.').pop()?.toLowerCase()] || 'other';
const fmtBytes = (b) => {
  if (!b) return '—';
  const k=1024, s=['B','KB','MB','GB'], i=Math.floor(Math.log(b)/Math.log(k));
  return `${parseFloat((b/Math.pow(k,i)).toFixed(1))} ${s[i]}`;
};
const fmtDate = (ts) => ts?.toDate
  ? ts.toDate().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
  : '';

// ── Upload progress card ───────────────────────────────────────────────────
function ProgressItem({ item }) {
  const m = TYPE_META[getType(item.name)];
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border"
      style={{background:'var(--surface)',borderColor:'var(--border)'}}>
      <span className={`w-9 h-9 flex items-center justify-center rounded-lg text-lg flex-shrink-0 ${m.bg}`}>
        {m.emoji}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{color:'var(--text)'}}>{item.name}</p>
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-violet-500 rounded-full transition-all"
              style={{width:`${item.progress}%`}} />
          </div>
          <span className="text-xs flex-shrink-0" style={{color:'var(--text-muted)'}}>
            {Math.round(item.progress)}%
          </span>
        </div>
      </div>
      {item.progress >= 100 && <span className="text-emerald-500 flex-shrink-0">✓</span>}
    </div>
  );
}

// ── File card (grid or list) ───────────────────────────────────────────────
function FileCard({ file, onDelete, view }) {
  const m = TYPE_META[getType(file.name)];
  const copy = () => {
    navigator.clipboard.writeText(file.url);
    toast.success('Link copied!');
  };

  if (view === 'grid') {
    return (
      <div className="rounded-xl border overflow-hidden hover:shadow-md transition-shadow group"
        style={{background:'var(--surface)',borderColor:'var(--border)'}}>
        {/* Preview */}
        <div className={`h-36 flex items-center justify-center relative ${m.bg}`}>
          {file.type === 'image'
            ? <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
            : <span className="text-5xl">{m.emoji}</span>
          }
          {/* Hover actions */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <a href={file.url} target="_blank" rel="noreferrer"
              className="p-2 bg-white rounded-lg hover:bg-gray-100" title="Open">
              <ArrowDownTrayIcon className="w-4 h-4 text-gray-700" />
            </a>
            <button onClick={copy} className="p-2 bg-white rounded-lg hover:bg-gray-100" title="Copy link">
              <ClipboardDocumentIcon className="w-4 h-4 text-gray-700" />
            </button>
            <button onClick={() => onDelete(file)}
              className="p-2 bg-white rounded-lg hover:bg-red-50" title="Delete">
              <TrashIcon className="w-4 h-4 text-red-500" />
            </button>
          </div>
        </div>
        <div className="p-3">
          <p className="text-sm font-medium truncate" style={{color:'var(--text)'}}>{file.name}</p>
          <div className="flex items-center justify-between mt-1">
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${m.bg} ${m.tc}`}>
              {m.label}
            </span>
            <span className="text-xs" style={{color:'var(--text-muted)'}}>{fmtBytes(file.size)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3.5 rounded-xl border hover:shadow-sm transition-shadow group"
      style={{background:'var(--surface)',borderColor:'var(--border)'}}>
      <span className={`w-10 h-10 flex items-center justify-center rounded-xl text-xl flex-shrink-0 ${m.bg}`}>
        {m.emoji}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{color:'var(--text)'}}>{file.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className={`text-xs font-medium ${m.tc}`}>{m.label}</span>
          <span className="text-gray-300">·</span>
          <span className="text-xs" style={{color:'var(--text-muted)'}}>{fmtBytes(file.size)}</span>
          {file.uploadedAt && (
            <>
              <span className="text-gray-300">·</span>
              <span className="text-xs" style={{color:'var(--text-muted)'}}>{fmtDate(file.uploadedAt)}</span>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <a href={file.url} target="_blank" rel="noreferrer"
          className="p-1.5 rounded-lg hover:bg-gray-100" style={{color:'var(--text-muted)'}}>
          <ArrowDownTrayIcon className="w-4 h-4" />
        </a>
        <button onClick={copy} className="p-1.5 rounded-lg hover:bg-gray-100" style={{color:'var(--text-muted)'}}>
          <ClipboardDocumentIcon className="w-4 h-4" />
        </button>
        <button onClick={() => onDelete(file)}
          className="p-1.5 rounded-lg hover:bg-red-50 text-red-400">
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function FilesPage() {
  const { user } = useAuth();
  const [files, setFiles]       = useState([]);
  const [uploads, setUploads]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [dragging, setDragging] = useState(false);
  const [search, setSearch]     = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [view, setView]         = useState('grid');
  const fileRef = useRef();

  const filesCol = useCallback(
    () => user ? collection(db, 'users', user.uid, 'files') : null,
    [user]
  );

  const fetchFiles = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const snap = await getDocs(query(filesCol(), orderBy('uploadedAt', 'desc')));
      setFiles(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } finally { setLoading(false); }
  }, [user, filesCol]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  // Upload to Cloudinary, then save metadata to Firestore
  const uploadFiles = (fileList) => {
    if (!user || !fileList?.length) return;
    if (!UPLOAD_URL) {
      toast.error('Configure Cloudinary first — see the setup banner above.');
      return;
    }
    Array.from(fileList).forEach((file) => {
      const id = `${Date.now()}-${Math.random()}`;
      setUploads(p => [...p, { id, name: file.name, progress: 0 }]);

      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', UPLOAD_PRESET);
      fd.append('folder', `reachflow/${user.uid}`);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', UPLOAD_URL);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable)
          setUploads(p => p.map(u =>
            u.id === id ? { ...u, progress: (e.loaded / e.total) * 100 } : u
          ));
      };

      xhr.onload = async () => {
        if (xhr.status === 200) {
          const res  = JSON.parse(xhr.responseText);
          const meta = {
            name: file.name, url: res.secure_url,
            publicId: res.public_id, size: file.size,
            type: getType(file.name), uploadedAt: serverTimestamp(),
          };
          const ref = await addDoc(filesCol(), meta);
          setFiles(p => [{ id: ref.id, ...meta, uploadedAt: { toDate: () => new Date() } }, ...p]);
          toast.success(`${file.name} uploaded`);
        } else {
          toast.error(`Failed to upload ${file.name}`);
        }
        setTimeout(() => setUploads(p => p.filter(u => u.id !== id)), 1500);
      };
      xhr.onerror = () => {
        toast.error(`Upload failed: ${file.name}`);
        setUploads(p => p.filter(u => u.id !== id));
      };
      xhr.send(fd);
    });
  };

  const handleDelete = async (file) => {
    if (!confirm(`Delete "${file.name}"?`)) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'files', file.id));
      setFiles(p => p.filter(f => f.id !== file.id));
      toast.success('File deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const onDragOver  = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); };
  const onDrop      = (e) => { e.preventDefault(); setDragging(false); uploadFiles(e.dataTransfer.files); };

  const filtered = files.filter(f =>
    (!search || f.name.toLowerCase().includes(search.toLowerCase())) &&
    (typeFilter === 'all' || f.type === typeFilter)
  );
  const totalSize = files.reduce((s, f) => s + (f.size || 0), 0);

  return (
    <DashboardLayout title="Files">

      {/* Setup banner */}
      {!UPLOAD_URL && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm">
          <p className="font-semibold text-amber-800 mb-2">Setup file uploads (free, 2 min)</p>
          <ol className="list-decimal list-inside space-y-1 text-amber-700">
            <li>Free account at <strong>cloudinary.com</strong> — 25 GB, no credit card</li>
            <li>Settings → Upload → Upload presets → Add preset → set <strong>Unsigned</strong> → Save</li>
            <li>Add to <code className="bg-amber-100 px-1 rounded">.env.local</code>:
              <code className="block bg-amber-100 px-2 py-1 rounded mt-1 text-xs">
                NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=xxx{'\n'}
                NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=xxx
              </code>
            </li>
            <li>Rebuild: <code className="bg-amber-100 px-1 rounded">npm run build</code> then redeploy</li>
          </ol>
        </div>
      )}

      {/* Stats row */}
      <div className="flex flex-wrap gap-4 mb-6">
        {[
          { emoji: '📁', label: 'Total files',   value: files.length },
          { emoji: '💾', label: 'Storage used',  value: fmtBytes(totalSize) },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-3 px-4 py-3 rounded-xl border shadow-sm"
            style={{background:'var(--surface)',borderColor:'var(--border)'}}>
            <span className="text-2xl">{s.emoji}</span>
            <div>
              <p className="text-xs" style={{color:'var(--text-muted)'}}>{s.label}</p>
              <p className="text-lg font-bold" style={{color:'var(--text)'}}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Drop zone */}
      <div
        onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className={`relative mb-6 border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer
          transition-all duration-200
          ${dragging
            ? 'border-violet-500 bg-violet-50 scale-[1.01]'
            : 'border-gray-200 hover:border-violet-400'
          }`}
        style={{background: dragging ? undefined : 'var(--surface)'}}
      >
        <input ref={fileRef} type="file" multiple className="hidden"
          onChange={e => uploadFiles(e.target.files)} />
        <div className="flex flex-col items-center gap-3 pointer-events-none">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${dragging ? 'bg-violet-100' : 'bg-gray-100'}`}>
            <ArrowUpTrayIcon className={`w-7 h-7 ${dragging ? 'text-violet-600' : 'text-gray-400'}`} />
          </div>
          <div>
            <p className="text-base font-semibold" style={{color:'var(--text)'}}>
              {dragging ? 'Drop files here' : 'Drag & drop files here'}
            </p>
            <p className="text-sm mt-1" style={{color:'var(--text-muted)'}}>
              or <span className="text-violet-600 font-medium">click to browse</span> — any file type
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-1">
            {['Images','Videos','PDFs','Word','Excel','Audio','ZIP','Code','+ more'].map(t => (
              <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-gray-100"
                style={{color:'var(--text-muted)'}}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Active upload progress */}
      {uploads.length > 0 && (
        <div className="mb-6 space-y-2">
          <p className="text-sm font-medium mb-2" style={{color:'var(--text)'}}>Uploading…</p>
          {uploads.map(u => <ProgressItem key={u.id} item={u} />)}
        </div>
      )}

      {/* Search + filter + view toggle */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-violet-500"
            style={{background:'var(--surface)',borderColor:'var(--border)',color:'var(--text)'}}
            placeholder="Search files…" value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
              <XMarkIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-violet-500"
          style={{background:'var(--surface)',borderColor:'var(--border)',color:'var(--text)'}}>
          {[
            ['all','All files'],['image','Images'],['video','Videos'],
            ['audio','Audio'],['pdf','PDFs'],['word','Word'],
            ['excel','Excel'],['code','Code'],['archive','Archives'],
          ].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>

        <div className="flex rounded-lg border overflow-hidden" style={{borderColor:'var(--border)'}}>
          {[['grid','⊞ Grid'],['list','☰ List']].map(([v,l]) => (
            <button key={v} onClick={() => setView(v)}
              className={`px-3 py-2 text-sm font-medium transition-colors ${view===v ? 'bg-violet-600 text-white' : ''}`}
              style={view!==v ? {color:'var(--text-muted)',background:'var(--surface)'} : {}}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {!loading && (
        <p className="text-xs mb-3" style={{color:'var(--text-muted)'}}>
          {filtered.length} file{filtered.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* File grid / list */}
      {loading ? (
        <div className={view === 'grid'
          ? 'grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4'
          : 'space-y-2'}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}
              className={`animate-pulse rounded-xl ${view==='grid'?'h-48':'h-16'}`}
              style={{background:'var(--border)'}} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <FolderOpenIcon className="w-12 h-12 mx-auto mb-4 text-gray-200" />
          <p className="text-sm" style={{color:'var(--text-muted)'}}>
            {files.length === 0
              ? 'No files yet. Upload your first file above.'
              : 'No files match your search.'}
          </p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(f => <FileCard key={f.id} file={f} onDelete={handleDelete} view="grid" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(f => <FileCard key={f.id} file={f} onDelete={handleDelete} view="list" />)}
        </div>
      )}
    </DashboardLayout>
  );
}
