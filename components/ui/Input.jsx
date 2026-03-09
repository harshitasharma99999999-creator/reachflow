// Form input components — dark-mode aware
import { forwardRef } from 'react';

const baseInput = `
  w-full rounded-lg border px-3 py-2 text-sm
  focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent
  disabled:opacity-50 disabled:cursor-not-allowed
  transition-all duration-150
`;

export const Input = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium" style={{ color: 'var(--text)' }}>{label}</label>}
    <input
      ref={ref}
      className={`${baseInput} ${error ? 'border-red-400 focus:ring-red-400' : ''} ${className}`}
      style={{ background: 'var(--surface)', borderColor: error ? undefined : 'var(--border)', color: 'var(--text)' }}
      {...props}
    />
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
));
Input.displayName = 'Input';

export const Textarea = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium" style={{ color: 'var(--text)' }}>{label}</label>}
    <textarea
      ref={ref}
      rows={4}
      className={`${baseInput} resize-none ${error ? 'border-red-400 focus:ring-red-400' : ''} ${className}`}
      style={{ background: 'var(--surface)', borderColor: error ? undefined : 'var(--border)', color: 'var(--text)' }}
      {...props}
    />
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
));
Textarea.displayName = 'Textarea';

export const Select = forwardRef(({ label, error, children, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium" style={{ color: 'var(--text)' }}>{label}</label>}
    <select
      ref={ref}
      className={`${baseInput} ${error ? 'border-red-400' : ''} ${className}`}
      style={{ background: 'var(--surface)', borderColor: error ? undefined : 'var(--border)', color: 'var(--text)' }}
      {...props}
    >
      {children}
    </select>
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
));
Select.displayName = 'Select';
