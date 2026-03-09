// Guided app tour — shown automatically on first visit, re-triggerable from header
import { useState, useEffect } from 'react';
import {
  UsersIcon,
  DocumentTextIcon,
  MegaphoneIcon,
  ChatBubbleLeftRightIcon,
  EnvelopeIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  XMarkIcon,
  SparklesIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';

const STEPS = [
  {
    icon: SparklesIcon,
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    title: 'Welcome to ReachFlow!',
    subtitle: 'Your all-in-one outreach platform',
    content: (
      <div className="space-y-3">
        <p className="text-sm text-gray-600">
          ReachFlow lets you send bulk messages to your contacts via <strong>WhatsApp</strong> and <strong>Email</strong> — all from one dashboard.
        </p>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { icon: '👥', label: 'Import Contacts' },
            { icon: '📝', label: 'Create Templates' },
            { icon: '🚀', label: 'Launch Campaigns' },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gray-50 border border-gray-100">
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs font-medium text-gray-700 text-center">{item.label}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">This tour takes about 2 minutes. You can skip or replay it anytime.</p>
      </div>
    ),
  },
  {
    icon: UsersIcon,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    title: 'Step 1 — Add Contacts',
    subtitle: 'Build your audience',
    content: (
      <div className="space-y-3">
        <p className="text-sm text-gray-600">
          Go to <strong>Contacts</strong> in the sidebar to add the people you want to reach.
        </p>
        <div className="space-y-2">
          {[
            { emoji: '➕', text: 'Add contacts one by one using the form' },
            { emoji: '📂', text: 'Import a CSV or Excel file with Name, Email, Phone columns' },
            { emoji: '🔍', text: 'Search and manage your contact list anytime' },
          ].map((item) => (
            <div key={item.text} className="flex items-start gap-3 p-2.5 rounded-lg bg-blue-50">
              <span className="text-base flex-shrink-0">{item.emoji}</span>
              <span className="text-sm text-blue-800">{item.text}</span>
            </div>
          ))}
        </div>
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
          <p className="text-xs text-amber-700">
            <strong>CSV format:</strong> Make sure your file has columns named <code className="bg-amber-100 px-1 rounded">name</code>, <code className="bg-amber-100 px-1 rounded">email</code>, and <code className="bg-amber-100 px-1 rounded">phone</code>.
          </p>
        </div>
      </div>
    ),
  },
  {
    icon: DocumentTextIcon,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    title: 'Step 2 — Create Templates',
    subtitle: 'Design your messages',
    content: (
      <div className="space-y-3">
        <p className="text-sm text-gray-600">
          Go to <strong>Templates</strong> to write the messages you'll send. Create separate templates for WhatsApp and Email.
        </p>
        <div className="space-y-2">
          {[
            { emoji: '💬', text: 'WhatsApp templates — plain text messages with variables' },
            { emoji: '📧', text: 'Email templates — with subject line and rich body' },
            { emoji: '🔀', text: 'Use {{name}}, {{email}} as placeholders — they get replaced per contact' },
          ].map((item) => (
            <div key={item.text} className="flex items-start gap-3 p-2.5 rounded-lg bg-indigo-50">
              <span className="text-base flex-shrink-0">{item.emoji}</span>
              <span className="text-sm text-indigo-800">{item.text}</span>
            </div>
          ))}
        </div>
        <div className="p-3 rounded-lg bg-gray-50 border border-gray-100 font-mono text-xs text-gray-600">
          Hi {'{{name}}'}, we have an exciting offer for you...
        </div>
      </div>
    ),
  },
  {
    icon: MegaphoneIcon,
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    title: 'Step 3 — Launch a Campaign',
    subtitle: 'Send to your audience',
    content: (
      <div className="space-y-3">
        <p className="text-sm text-gray-600">
          Go to <strong>Campaigns</strong> and click <strong>+ New Campaign</strong>. Follow the 5-step wizard:
        </p>
        <div className="space-y-1.5">
          {[
            { step: '1', label: 'Details', desc: 'Name the campaign, pick Email or WhatsApp' },
            { step: '2', label: 'Team', desc: 'Optionally add collaborators (just for reference)' },
            { step: '3', label: 'Audience', desc: 'Pick which contacts to send to' },
            { step: '4', label: 'Template', desc: 'Choose the message template to use' },
            { step: '5', label: 'Review & Create', desc: 'Confirm everything, then save' },
          ].map((item) => (
            <div key={item.step} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
                {item.step}
              </div>
              <span className="text-sm text-gray-700"><strong>{item.label}</strong> — {item.desc}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500">After creating, hit the <strong>Launch</strong> button on the campaign row to start sending.</p>
      </div>
    ),
  },
  {
    icon: ChatBubbleLeftRightIcon,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    title: 'Setup — WhatsApp API',
    subtitle: 'Get your credentials from Meta',
    content: (
      <div className="space-y-3">
        <p className="text-sm text-gray-600">
          To send WhatsApp messages, go to <strong>Settings → WhatsApp</strong> and fill in your credentials. Here's how to get them:
        </p>
        <div className="space-y-2">
          {[
            {
              num: '1',
              title: 'Create a Meta Developer App',
              desc: 'Go to developers.facebook.com → My Apps → Create App → select "Business" type.',
            },
            {
              num: '2',
              title: 'Add WhatsApp to your app',
              desc: 'Inside your app, click "Add Product" → WhatsApp → Set Up.',
            },
            {
              num: '3',
              title: 'Get your Phone Number ID',
              desc: 'In your app → WhatsApp → API Setup. You\'ll see a "Phone Number ID" — copy it.',
            },
            {
              num: '4',
              title: 'Get your Access Token',
              desc: 'On the same API Setup page, copy the temporary token (starts with EAA...). For a permanent token: go to business.facebook.com → Settings → System Users → Generate Token.',
            },
          ].map((item) => (
            <div key={item.num} className="flex gap-3 p-2.5 rounded-lg bg-green-50">
              <div className="w-5 h-5 rounded-full bg-green-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {item.num}
              </div>
              <div>
                <p className="text-xs font-semibold text-green-900">{item.title}</p>
                <p className="text-xs text-green-700 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-100">
          <p className="text-xs text-amber-700">
            <strong>Tip:</strong> The temporary token expires in 24 hours. Use a System User token from business.facebook.com for production.
          </p>
        </div>
      </div>
    ),
  },
  {
    icon: EnvelopeIcon,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    title: 'Setup — Email / SMTP',
    subtitle: 'Connect your email server',
    content: (
      <div className="space-y-3">
        <p className="text-sm text-gray-600">
          To send emails, go to <strong>Settings → Email / SMTP</strong>. You need an SMTP server. Here are your options:
        </p>
        <div className="space-y-2">
          <div className="p-2.5 rounded-lg bg-blue-50">
            <p className="text-xs font-semibold text-blue-900 mb-1">Option A — Gmail (easiest for testing)</p>
            <ul className="text-xs text-blue-700 space-y-0.5">
              <li>• Host: <code className="bg-blue-100 px-1 rounded">smtp.gmail.com</code> | Port: <code className="bg-blue-100 px-1 rounded">587</code></li>
              <li>• Enable 2FA on your Google account</li>
              <li>• Go to Google Account → Security → App Passwords → generate one</li>
              <li>• Use that App Password (not your Gmail password) in the Password field</li>
            </ul>
          </div>
          <div className="p-2.5 rounded-lg bg-purple-50">
            <p className="text-xs font-semibold text-purple-900 mb-1">Option B — SendGrid / Mailgun / SES (production)</p>
            <ul className="text-xs text-purple-700 space-y-0.5">
              <li>• Sign up for a free account on any of these services</li>
              <li>• They provide SMTP credentials in their dashboard</li>
              <li>• Much better deliverability for bulk campaigns</li>
            </ul>
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-100">
          <p className="text-xs text-amber-700">
            <strong>Note:</strong> Email sending requires a server deployment (not just static hosting). It works on Vercel, Railway, or any Node.js host.
          </p>
        </div>
      </div>
    ),
  },
  {
    icon: CheckCircleIcon,
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    title: "You're all set!",
    subtitle: 'Ready to start reaching people',
    content: (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Here's your quick checklist before launching your first campaign:
        </p>
        <div className="space-y-2">
          {[
            'Add at least one contact (Contacts page)',
            'Create a WhatsApp or Email template (Templates page)',
            'Configure WhatsApp credentials in Settings → WhatsApp',
            'Or configure SMTP in Settings → Email',
            'Create a campaign and hit Launch!',
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-emerald-50">
              <CheckCircleIcon className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span className="text-sm text-emerald-800">{item}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">
          You can replay this tour anytime by clicking the <strong>?</strong> button in the top bar.
        </p>
      </div>
    ),
  },
];

export default function AppTour({ open, onClose }) {
  const [step, setStep] = useState(0);

  // Reset to first step when opened
  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  if (!open) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;
  const isFirst = step === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-lg rounded-2xl shadow-2xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors z-10"
          style={{ color: 'var(--text-muted)' }}
        >
          <XMarkIcon className="w-5 h-5" />
        </button>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-1.5 pt-5 pb-1">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`rounded-full transition-all ${
                i === step
                  ? 'w-6 h-2 bg-violet-600'
                  : i < step
                  ? 'w-2 h-2 bg-violet-300'
                  : 'w-2 h-2 bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          {/* Icon + title */}
          <div className="flex items-start gap-4 mb-5">
            <div className={`w-12 h-12 rounded-xl ${current.iconBg} flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-6 h-6 ${current.iconColor}`} />
            </div>
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--text)' }}>{current.title}</h3>
              <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{current.subtitle}</p>
            </div>
          </div>

          {/* Body */}
          <div className="max-h-80 overflow-y-auto pr-1">
            {current.content}
          </div>
        </div>

        {/* Footer nav */}
        <div
          className="flex items-center justify-between px-6 py-4 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {step + 1} / {STEPS.length}
          </span>
          <div className="flex gap-2">
            {!isFirst && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
                style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                Back
              </button>
            )}
            {isLast ? (
              <button
                onClick={onClose}
                className="flex items-center gap-1.5 px-5 py-2 text-sm font-medium rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors"
              >
                <CheckCircleIcon className="w-3.5 h-3.5" />
                Get Started
              </button>
            ) : (
              <button
                onClick={() => setStep((s) => s + 1)}
                className="flex items-center gap-1.5 px-5 py-2 text-sm font-medium rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors"
              >
                Next
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
