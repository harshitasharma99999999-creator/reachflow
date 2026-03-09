// Table components — dark-mode aware via CSS tokens
export function Table({ children, className = '' }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full" style={{ borderColor: 'var(--border)' }}>{children}</table>
    </div>
  );
}

export function Thead({ children }) {
  return <thead style={{ background: 'var(--surface-2, var(--surface))' }}>{children}</thead>;
}

export function Th({ children, className = '' }) {
  return (
    <th
      className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${className}`}
      style={{ color: 'var(--text-muted)' }}
    >
      {children}
    </th>
  );
}

export function Tbody({ children }) {
  return (
    <tbody
      className="divide-y"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {children}
    </tbody>
  );
}

export function Tr({ children, className = '', onClick }) {
  return (
    <tr
      className={`transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{ borderColor: 'var(--border)' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-2, #f9fafb)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--surface)'; }}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

export function Td({ children, className = '' }) {
  return (
    <td className={`px-4 py-3.5 text-sm ${className}`} style={{ color: 'var(--text)' }}>{children}</td>
  );
}

export function EmptyRow({ cols, message = 'No data found.' }) {
  return (
    <tr>
      <td colSpan={cols} className="py-16 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
        <div className="flex flex-col items-center gap-2">
          <span className="text-3xl">📭</span>
          <span>{message}</span>
        </div>
      </td>
    </tr>
  );
}
