// Metric stat card — dark-mode aware via CSS tokens
export default function StatCard({ title, value, icon: Icon, change, color = 'violet', description }) {
  const colors = {
    violet: { bg: 'bg-violet-50 dark:bg-violet-900/30', icon: 'text-violet-600', ring: 'ring-violet-100 dark:ring-violet-800' },
    green:  { bg: 'bg-emerald-50 dark:bg-emerald-900/30', icon: 'text-emerald-600', ring: 'ring-emerald-100 dark:ring-emerald-800' },
    blue:   { bg: 'bg-blue-50 dark:bg-blue-900/30', icon: 'text-blue-600', ring: 'ring-blue-100 dark:ring-blue-800' },
    amber:  { bg: 'bg-amber-50 dark:bg-amber-900/30', icon: 'text-amber-600', ring: 'ring-amber-100 dark:ring-amber-800' },
    red:    { bg: 'bg-red-50 dark:bg-red-900/30', icon: 'text-red-600', ring: 'ring-red-100 dark:ring-red-800' },
  };
  const c = colors[color];

  return (
    <div
      className="rounded-xl border shadow-sm p-6 flex flex-col gap-4 transition-colors"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>{title}</p>
        {Icon && (
          <span className={`p-2.5 rounded-xl ring-1 ${c.bg} ${c.ring}`}>
            <Icon className={`w-5 h-5 ${c.icon}`} />
          </span>
        )}
      </div>
      <div>
        <p className="text-3xl font-bold" style={{ color: 'var(--text)' }}>{value}</p>
        {description && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{description}</p>}
        {change !== undefined && (
          <p className={`text-xs mt-1 font-medium ${change >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% from last month
          </p>
        )}
      </div>
    </div>
  );
}
