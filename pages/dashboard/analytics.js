// Analytics dashboard with charts
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/ui/StatCard';
import Card, { CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { getAnalytics } from '@/lib/firestore';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

const COLORS = ['#7c3aed', '#2563eb', '#10b981', '#f59e0b', '#ef4444'];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getAnalytics(user.uid).then(setStats).finally(() => setLoading(false));
  }, [user]);

  // Prepare chart data
  const campaignBarData = (stats?.campaigns || []).slice(0, 8).map((c) => ({
    name: c.name?.length > 14 ? c.name.slice(0, 14) + '…' : c.name,
    sent: c.sentCount || 0,
    failed: c.failedCount || 0,
  }));

  const channelPieData = [
    { name: 'Email', value: stats?.emailCampaigns || 0 },
    { name: 'WhatsApp', value: stats?.whatsappCampaigns || 0 },
  ].filter((d) => d.value > 0);

  const statusData = [
    { name: 'Sent', value: (stats?.campaigns || []).filter((c) => c.status === 'sent').length },
    { name: 'Pending', value: (stats?.campaigns || []).filter((c) => c.status === 'pending').length },
    { name: 'Failed', value: (stats?.campaigns || []).filter((c) => c.status === 'failed').length },
  ].filter((d) => d.value > 0);

  return (
    <DashboardLayout title="Analytics">
      {/* Top stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Sent"
          value={loading ? '—' : stats?.totalSent ?? 0}
          icon={EnvelopeIcon}
          color="blue"
          description="Across all campaigns"
        />
        <StatCard
          title="WhatsApp Campaigns"
          value={loading ? '—' : stats?.whatsappCampaigns ?? 0}
          icon={ChatBubbleLeftRightIcon}
          color="green"
        />
        <StatCard
          title="Success Rate"
          value={loading ? '—' : `${stats?.successRate ?? 0}%`}
          icon={CheckCircleIcon}
          color="violet"
        />
        <StatCard
          title="Total Campaigns"
          value={loading ? '—' : stats?.totalCampaigns ?? 0}
          icon={ChartBarIcon}
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Bar chart – messages per campaign */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader title="Messages per Campaign" subtitle="Sent vs. failed breakdown" />
            {loading ? (
              <div className="h-56 bg-gray-50 rounded-xl animate-pulse" />
            ) : campaignBarData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-gray-400 text-sm">
                No campaign data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={campaignBarData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 12 }}
                    cursor={{ fill: '#f5f3ff' }}
                  />
                  <Bar dataKey="sent" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Sent" />
                  <Bar dataKey="failed" fill="#fca5a5" radius={[4, 4, 0, 0]} name="Failed" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* Pie – channel split */}
        <Card>
          <CardHeader title="Channel Split" />
          {loading ? (
            <div className="h-56 bg-gray-50 rounded-xl animate-pulse" />
          ) : channelPieData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-gray-400 text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={channelPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {channelPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Campaign status breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Campaign Status" />
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />)}
            </div>
          ) : statusData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No campaigns yet</p>
          ) : (
            <div className="space-y-3">
              {statusData.map((s) => {
                const total = statusData.reduce((sum, d) => sum + d.value, 0);
                const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
                return (
                  <div key={s.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <Badge label={s.name.toLowerCase()} />
                        <span className="text-sm text-gray-700">{s.value} campaigns</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{pct}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          s.name === 'Sent' ? 'bg-emerald-500' : s.name === 'Pending' ? 'bg-amber-400' : 'bg-red-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recent activity list */}
        <Card>
          <CardHeader title="Recent Campaigns" />
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
              ))
            ) : (stats?.campaigns || []).length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No campaigns</p>
            ) : (
              (stats?.campaigns || []).slice(0, 6).map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2.5">
                    <span className={`p-1.5 rounded-lg ${c.channel === 'email' ? 'bg-blue-100' : 'bg-green-100'}`}>
                      {c.channel === 'email'
                        ? <EnvelopeIcon className="w-3.5 h-3.5 text-blue-600" />
                        : <ChatBubbleLeftRightIcon className="w-3.5 h-3.5 text-green-600" />
                      }
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.sentCount || 0} sent</p>
                    </div>
                  </div>
                  <Badge label={c.status} />
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
