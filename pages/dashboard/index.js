// Main dashboard home page
import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/ui/StatCard';
import Card, { CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { getAnalytics } from '@/lib/firestore';
import {
  UsersIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  PlusIcon,
  MegaphoneIcon,
} from '@heroicons/react/24/outline';

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getAnalytics(user.uid)
      .then(setStats)
      .finally(() => setLoading(false));
  }, [user]);

  const recentCampaigns = stats?.campaigns?.slice(0, 5) || [];

  return (
    <DashboardLayout title="Dashboard">
      {/* Greeting */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">
          Good morning, {user?.displayName?.split(' ')[0] || 'there'} 👋
        </h2>
        <p className="text-gray-500 mt-1 text-sm">
          Here&apos;s what&apos;s happening with your outreach today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Contacts"
          value={loading ? '—' : stats?.totalContacts ?? 0}
          icon={UsersIcon}
          color="violet"
          description="All imported contacts"
        />
        <StatCard
          title="Emails Sent"
          value={loading ? '—' : stats?.totalSent ?? 0}
          icon={EnvelopeIcon}
          color="blue"
          description="Across all campaigns"
        />
        <StatCard
          title="WhatsApp Sent"
          value={loading ? '—' : stats?.whatsappCampaigns ?? 0}
          icon={ChatBubbleLeftRightIcon}
          color="green"
          description="Via Cloud API"
        />
        <StatCard
          title="Success Rate"
          value={loading ? '—' : `${stats?.successRate ?? 0}%`}
          icon={ChartBarIcon}
          color="amber"
          description="Messages delivered"
        />
      </div>

      {/* Quick actions + recent campaigns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick actions */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader title="Quick Start" subtitle="Jump right in" />
            <div className="space-y-3">
              <Link href="/dashboard/campaigns">
                <Button variant="primary" className="w-full justify-start gap-3">
                  <MegaphoneIcon className="w-4 h-4" />
                  New Campaign
                </Button>
              </Link>
              <Link href="/dashboard/contacts">
                <Button variant="secondary" className="w-full justify-start gap-3">
                  <UsersIcon className="w-4 h-4" />
                  Add Contacts
                </Button>
              </Link>
              <Link href="/dashboard/templates">
                <Button variant="secondary" className="w-full justify-start gap-3">
                  <PlusIcon className="w-4 h-4" />
                  Create Template
                </Button>
              </Link>
            </div>
          </Card>

          {/* Summary mini-stats */}
          <Card className="mt-4">
            <CardHeader title="Overview" />
            <div className="space-y-3">
              {[
                { label: 'Active campaigns', value: stats?.totalCampaigns ?? 0 },
                { label: 'Templates created', value: stats?.totalTemplates ?? 0 },
                { label: 'Failed deliveries', value: stats?.totalFailed ?? 0 },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">{item.label}</span>
                  <span className="text-sm font-semibold text-gray-900">{loading ? '—' : item.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Recent campaigns */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Recent Campaigns"
              subtitle="Your latest outreach activity"
              action={
                <Link href="/dashboard/campaigns">
                  <Button variant="ghost" size="sm">View all →</Button>
                </Link>
              }
            />
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : recentCampaigns.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-4xl mb-3">🚀</p>
                <p className="text-gray-500 text-sm">No campaigns yet.</p>
                <Link href="/dashboard/campaigns">
                  <Button className="mt-4" size="sm">Create your first campaign</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCampaigns.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${c.channel === 'email' ? 'bg-blue-100' : 'bg-green-100'}`}>
                        {c.channel === 'email' ? (
                          <EnvelopeIcon className="w-4 h-4 text-blue-600" />
                        ) : (
                          <ChatBubbleLeftRightIcon className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{c.name}</p>
                        <p className="text-xs text-gray-400">{c.sentCount || 0} sent · {c.failedCount || 0} failed</p>
                      </div>
                    </div>
                    <Badge label={c.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
