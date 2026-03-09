// Settings page – SMTP, WhatsApp API, and account settings
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card, { CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import toast from 'react-hot-toast';
import {
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
  ShieldCheckIcon,
  PhoneIcon,
} from '@heroicons/react/24/outline';

const TABS = [
  { id: 'account', label: 'Account', icon: UserIcon },
  { id: 'email', label: 'Email / SMTP', icon: EnvelopeIcon },
  { id: 'whatsapp', label: 'WhatsApp (Meta)', icon: ChatBubbleLeftRightIcon },
  { id: 'twilio', label: 'Twilio WhatsApp', icon: PhoneIcon },
  { id: 'security', label: 'Security', icon: ShieldCheckIcon },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [saving, setSaving] = useState(false);

  const [account, setAccount] = useState({ displayName: '', email: '' });
  const [smtp, setSmtp] = useState({ host: '', port: '587', user: '', pass: '', from: '' });
  const [wa, setWa] = useState({ token: '', phoneId: '', apiVersion: 'v18.0' });
  const [twilio, setTwilio] = useState({ accountSid: '', authToken: '', fromNumber: '' });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { ok, message }

  // Load existing settings from Firestore
  useEffect(() => {
    if (!user) return;
    setAccount({ displayName: user.displayName || '', email: user.email || '' });
    getDoc(doc(db, 'users', user.uid, 'settings', 'integrations')).then((snap) => {
      if (snap.exists()) {
        const d = snap.data();
        if (d.smtp) setSmtp(d.smtp);
        if (d.whatsapp) setWa(d.whatsapp);
        if (d.twilio) setTwilio(d.twilio);
      }
    });
  }, [user]);

  const setField = (setter) => (key) => (e) => setter((f) => ({ ...f, [key]: e.target.value }));
  const setA = setField(setAccount);
  const setS = setField(setSmtp);
  const setW = setField(setWa);
  const setT = setField(setTwilio);

  const saveAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(auth.currentUser, { displayName: account.displayName });
      toast.success('Account updated');
    } catch {
      toast.error('Failed to update account');
    } finally {
      setSaving(false);
    }
  };

  const saveSmtp = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', user.uid, 'settings', 'integrations'), { smtp }, { merge: true });
      toast.success('SMTP settings saved');
    } catch {
      toast.error('Failed to save SMTP settings');
    } finally {
      setSaving(false);
    }
  };

  const saveWhatsApp = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', user.uid, 'settings', 'integrations'), { whatsapp: wa }, { merge: true });
      toast.success('WhatsApp settings saved');
    } catch {
      toast.error('Failed to save WhatsApp settings');
    } finally {
      setSaving(false);
    }
  };

  const testWhatsApp = async () => {
    if (!wa.token || !wa.phoneId) {
      setTestResult({ ok: false, message: 'Fill in your Access Token and Phone Number ID first.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      // Fetch phone number info from Meta Graph API to validate credentials
      const apiVersion = wa.apiVersion || 'v18.0';
      const url = `https://graph.facebook.com/${apiVersion}/${wa.phoneId}?fields=display_phone_number,verified_name,quality_rating,status&access_token=${wa.token}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.error) {
        setTestResult({ ok: false, message: `Meta API error: ${data.error.message} (code ${data.error.code})` });
      } else {
        setTestResult({
          ok: true,
          message: `Connected! Number: ${data.display_phone_number || 'N/A'} · Name: ${data.verified_name || 'N/A'} · Status: ${data.status || 'N/A'} · Quality: ${data.quality_rating || 'N/A'}`,
        });
      }
    } catch (err) {
      setTestResult({ ok: false, message: `Network error: ${err.message}` });
    } finally {
      setTesting(false);
    }
  };

  const saveTwilio = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', user.uid, 'settings', 'integrations'), { twilio }, { merge: true });
      toast.success('Twilio settings saved');
    } catch {
      toast.error('Failed to save Twilio settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Settings">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tabs sidebar */}
        <div className="lg:w-52 flex-shrink-0">
          <Card padding={false}>
            <nav className="p-2 space-y-0.5">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === id
                      ? 'bg-violet-600 text-white'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                </button>
              ))}
            </nav>
          </Card>
        </div>

        {/* Tab content */}
        <div className="flex-1 min-w-0">
          {/* Account tab */}
          {activeTab === 'account' && (
            <Card>
              <CardHeader title="Account Settings" subtitle="Update your profile information" />
              <form onSubmit={saveAccount} className="space-y-4 max-w-md">
                <Input label="Display name" value={account.displayName} onChange={setA('displayName')} placeholder="Jane Doe" />
                <Input label="Email address" value={account.email} disabled className="bg-gray-50 cursor-not-allowed" />
                <p className="text-xs text-gray-400">Email cannot be changed here. Contact support if needed.</p>
                <Button type="submit" loading={saving}>Save changes</Button>
              </form>
            </Card>
          )}

          {/* SMTP / Email tab */}
          {activeTab === 'email' && (
            <Card>
              <CardHeader title="Email / SMTP Settings" subtitle="Configure your outbound email server" />
              <div className="mb-4 p-3.5 bg-blue-50 rounded-xl text-sm text-blue-700 border border-blue-100">
                <strong>Tip:</strong> Use Gmail SMTP (smtp.gmail.com, port 587) with an App Password, or services like SendGrid, Mailgun, or Amazon SES.
              </div>
              <form onSubmit={saveSmtp} className="space-y-4 max-w-md">
                <Input label="SMTP Host" placeholder="smtp.gmail.com" value={smtp.host} onChange={setS('host')} />
                <Input label="SMTP Port" type="number" placeholder="587" value={smtp.port} onChange={setS('port')} />
                <Input label="Username / Email" placeholder="you@gmail.com" value={smtp.user} onChange={setS('user')} />
                <Input label="Password / App Password" type="password" placeholder="••••••••••••" value={smtp.pass} onChange={setS('pass')} />
                <Input label="From name / email" placeholder="Jane from Acme <jane@acme.com>" value={smtp.from} onChange={setS('from')} />
                <Button type="submit" loading={saving}>Save SMTP settings</Button>
              </form>
            </Card>
          )}

          {/* WhatsApp tab */}
          {activeTab === 'whatsapp' && (
            <Card>
              <CardHeader title="WhatsApp Cloud API" subtitle="Configure Meta WhatsApp Business API" />
              <div className="mb-4 p-3.5 bg-green-50 rounded-xl text-sm text-green-700 border border-green-100">
                <strong>Setup:</strong> Get your credentials from the{' '}
                <span className="font-semibold">Meta for Developers</span> portal → WhatsApp → API Setup.
                You&apos;ll need a Business Account, a Phone Number ID, and a Permanent Access Token.
              </div>
              <form onSubmit={saveWhatsApp} className="space-y-4 max-w-md">
                <Input label="WhatsApp Access Token" type="password" placeholder="EAAxxxxxxxxxxxxxxxxx" value={wa.token} onChange={(e) => { setW('token')(e); setTestResult(null); }} />
                <Input label="Phone Number ID" placeholder="1234567890123456" value={wa.phoneId} onChange={(e) => { setW('phoneId')(e); setTestResult(null); }} />
                <Input label="API Version" placeholder="v18.0" value={wa.apiVersion} onChange={setW('apiVersion')} />

                {/* Test connection result */}
                {testResult && (
                  <div className={`p-3 rounded-xl text-sm border ${testResult.ok ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    <span className="font-semibold">{testResult.ok ? '✅ Connection OK' : '❌ Connection Failed'}</span>
                    <p className="mt-1 text-xs leading-relaxed">{testResult.message}</p>
                    {!testResult.ok && (
                      <div className="mt-2 text-xs space-y-1 text-red-700">
                        <p className="font-semibold">Common fixes:</p>
                        <p>• Make sure your token starts with <code className="bg-red-100 px-1 rounded">EAA</code> (not an App Token)</p>
                        <p>• Get it from: My App → WhatsApp → API Setup → Temporary access token</p>
                        <p>• Tokens expire in 24h — generate a new one or use a System User token</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button type="submit" loading={saving}>Save settings</Button>
                  <Button type="button" variant="secondary" loading={testing} onClick={testWhatsApp}>
                    Test connection
                  </Button>
                </div>

                <div className="p-3.5 bg-amber-50 rounded-xl text-xs text-amber-800 border border-amber-100 space-y-1">
                  <p className="font-semibold">⚠️ Sandbox limitation</p>
                  <p>In test mode, you can only message <strong>verified test numbers</strong>.</p>
                  <p>In Meta portal: My App → WhatsApp → API Setup → &quot;To&quot; field → add &amp; verify recipient number via OTP.</p>
                  <p>For production bulk sending, you need <strong>pre-approved message templates</strong> on Meta.</p>
                </div>
              </form>
            </Card>
          )}

          {/* Twilio tab */}
          {activeTab === 'twilio' && (
            <Card>
              <CardHeader title="Twilio WhatsApp" subtitle="Send WhatsApp messages via Twilio — no Meta restrictions" />

              {/* Step-by-step guide */}
              <div className="mb-5 space-y-3">
                <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-sm font-semibold text-blue-900 mb-2">How to set up Twilio (5 minutes)</p>
                  <div className="space-y-2">
                    {[
                      {
                        num: '1',
                        title: 'Create a free Twilio account',
                        desc: 'Go to twilio.com → Sign up. You get $15 free credit — no credit card needed initially.',
                      },
                      {
                        num: '2',
                        title: 'Get your Account SID & Auth Token',
                        desc: 'After login, go to Console Dashboard (twilio.com/console). You\'ll see Account SID and Auth Token right on the homepage. Copy both.',
                      },
                      {
                        num: '3',
                        title: 'Activate the WhatsApp Sandbox',
                        desc: 'In Twilio Console → Messaging → Try it out → Send a WhatsApp message. You\'ll see a sandbox number (e.g. +14155238886) and a join keyword.',
                      },
                      {
                        num: '4',
                        title: 'Recipients join the sandbox (testing only)',
                        desc: 'Each recipient must WhatsApp the sandbox number with "join <your-keyword>" once. After that, you can freely message them — no per-number verification needed.',
                      },
                      {
                        num: '5',
                        title: 'Enter credentials below & save',
                        desc: 'Paste Account SID, Auth Token, and the sandbox From number. For production, use a Twilio-approved WhatsApp sender instead.',
                      },
                    ].map((item) => (
                      <div key={item.num} className="flex gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {item.num}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-blue-900">{item.title}</p>
                          <p className="text-xs text-blue-700 mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800">
                  <p className="font-semibold mb-1">✅ Why Twilio is better for testing</p>
                  <p>• No per-number pre-verification — just a one-time sandbox join</p>
                  <p>• No message template approval required</p>
                  <p>• $15 free credit ≈ ~1,500 WhatsApp messages</p>
                  <p>• Reliable delivery with detailed error logs</p>
                </div>
              </div>

              <form onSubmit={saveTwilio} className="space-y-4 max-w-md">
                <Input
                  label="Account SID"
                  placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  value={twilio.accountSid}
                  onChange={setT('accountSid')}
                />
                <Input
                  label="Auth Token"
                  type="password"
                  placeholder="Your Auth Token from Twilio Console"
                  value={twilio.authToken}
                  onChange={setT('authToken')}
                />
                <Input
                  label="From Number (WhatsApp)"
                  placeholder="+14155238886"
                  value={twilio.fromNumber}
                  onChange={setT('fromNumber')}
                />
                <p className="text-xs text-gray-400">
                  Use the Twilio sandbox number <code className="bg-gray-100 px-1 rounded">+14155238886</code> for testing,
                  or your approved Twilio WhatsApp number for production.
                </p>
                <Button type="submit" loading={saving}>Save Twilio settings</Button>
              </form>
            </Card>
          )}

          {/* Security tab */}
          {activeTab === 'security' && (
            <Card>
              <CardHeader title="Security" subtitle="Manage your account security" />
              <div className="space-y-4 max-w-md">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm font-medium text-gray-900 mb-1">Authentication method</p>
                  <p className="text-sm text-gray-500">
                    {user?.providerData?.[0]?.providerId === 'google.com'
                      ? 'Google OAuth — your account is secured by Google.'
                      : 'Email & Password — use a strong, unique password.'}
                  </p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-sm font-medium text-amber-800 mb-1">Data privacy</p>
                  <p className="text-sm text-amber-700">
                    All contact data and API credentials are stored securely in Firebase Firestore,
                    scoped exclusively to your user account.
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm font-medium text-gray-900 mb-1">Account ID</p>
                  <p className="text-xs font-mono text-gray-400">{user?.uid}</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
