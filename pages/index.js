// ReachFlow Landing Page
import Head from 'next/head';
import Link from 'next/link';
import { BoltIcon } from '@heroicons/react/24/outline';
import {
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  UsersIcon,
  ChartBarIcon,
  SparklesIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: EnvelopeIcon,
    title: 'Smart Email Outreach',
    desc: 'Send personalized emails at scale using dynamic templates with {{variables}} that feel human.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: ChatBubbleLeftRightIcon,
    title: 'WhatsApp Campaigns',
    desc: 'Reach contacts directly on WhatsApp via Cloud API. Higher open rates, faster responses.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: UsersIcon,
    title: 'Contact Management',
    desc: 'Import CSV, tag contacts, filter and segment your audience for targeted campaigns.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: SparklesIcon,
    title: 'Reusable Templates',
    desc: 'Create and reuse email & WhatsApp message templates with variable substitution.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: ClockIcon,
    title: 'Campaign Scheduling',
    desc: 'Schedule campaigns in advance. Set it and forget it — ReachFlow handles the rest.',
    color: 'bg-red-50 text-red-600',
  },
  {
    icon: ChartBarIcon,
    title: 'Analytics & Insights',
    desc: 'Track sent, delivered, and failed messages. Monitor campaign performance in real-time.',
    color: 'bg-emerald-50 text-emerald-600',
  },
];

export default function LandingPage() {
  return (
    <>
      <Head>
        <title>ReachFlow — Automated Email & WhatsApp Outreach</title>
        <meta name="description" content="Send personalized email and WhatsApp campaigns to your leads at scale." />
      </Head>

      <div className="min-h-screen bg-white text-gray-900">
        {/* Navigation */}
        <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <span className="flex items-center justify-center w-8 h-8 bg-violet-600 rounded-lg">
                <BoltIcon className="w-5 h-5 text-white" />
              </span>
              <span className="text-lg font-bold text-gray-900">ReachFlow</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
              <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
              <Link href="/login" className="hover:text-gray-900 transition-colors">Log in</Link>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login" className="hidden sm:block text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                Log in
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
              >
                Get started free
              </Link>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-50 text-violet-700 rounded-full text-sm font-medium mb-8 ring-1 ring-violet-200">
            <SparklesIcon className="w-4 h-4" />
            Now with WhatsApp Cloud API support
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Outreach that{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-blue-600">
              actually converts
            </span>
          </h1>
          <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Send personalized email and WhatsApp campaigns to your leads at scale.
            Built for founders, sales teams, and marketers who care about results.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-8 py-3.5 bg-violet-600 text-white text-base font-semibold rounded-xl hover:bg-violet-700 transition-all shadow-lg shadow-violet-200"
            >
              Start for free
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-gray-700 text-base font-semibold rounded-xl hover:bg-gray-50 transition-all border border-gray-200 shadow-sm"
            >
              Log in →
            </Link>
          </div>

          {/* Hero visual – mock dashboard */}
          <div className="mt-16 rounded-2xl overflow-hidden border border-gray-200 shadow-2xl shadow-gray-200 max-w-5xl mx-auto bg-gray-950">
            <div className="flex items-center gap-1.5 px-4 py-3 bg-gray-900 border-b border-gray-800">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-yellow-400" />
              <span className="w-3 h-3 rounded-full bg-green-500" />
              <span className="ml-4 text-xs text-gray-500 font-mono">ReachFlow Dashboard</span>
            </div>
            <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Contacts', value: '2,847' },
                { label: 'Emails Sent', value: '18,392' },
                { label: 'WhatsApp Sent', value: '5,201' },
                { label: 'Success Rate', value: '94.2%' },
              ].map((s) => (
                <div key={s.label} className="bg-gray-800 rounded-xl p-4">
                  <p className="text-gray-400 text-xs mb-2">{s.label}</p>
                  <p className="text-white text-2xl font-bold">{s.value}</p>
                </div>
              ))}
            </div>
            <div className="px-6 pb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['Q1 Campaign', 'Lead Nurture', 'Product Launch'].map((name, i) => (
                <div key={name} className="bg-gray-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-white text-sm font-medium">{name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${i === 0 ? 'bg-green-900 text-green-400' : i === 1 ? 'bg-violet-900 text-violet-400' : 'bg-blue-900 text-blue-400'}`}>
                      {i === 0 ? 'Sent' : i === 1 ? 'Active' : 'Scheduled'}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${i === 0 ? 'bg-green-500 w-full' : i === 1 ? 'bg-violet-500 w-3/5' : 'bg-blue-500 w-1/5'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Everything you need to reach leads</h2>
            <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto">
              A complete outreach platform — no duct-tape integrations required.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className={`inline-flex p-3 rounded-xl ${f.color} mb-4`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900">Ready to grow your pipeline?</h2>
            <p className="mt-4 text-lg text-gray-500">Join teams using ReachFlow to close more deals.</p>
            <Link
              href="/signup"
              className="mt-8 inline-block px-10 py-4 bg-violet-600 text-white text-lg font-semibold rounded-xl hover:bg-violet-700 transition-all shadow-lg shadow-violet-200"
            >
              Get started free
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-100 py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-violet-600 rounded flex items-center justify-center">
                <BoltIcon className="w-4 h-4 text-white" />
              </span>
              <span className="text-sm font-semibold text-gray-700">ReachFlow</span>
            </div>
            <p className="text-sm text-gray-400">© 2025 ReachFlow. Built for growth.</p>
          </div>
        </footer>
      </div>
    </>
  );
}
