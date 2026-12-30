import { Loader2 } from 'lucide-react';

const SIZE_MAP = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export default function LoadingSpinner({ size = 'md', label = '', className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2.5 text-slate-500 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className={`animate-spin text-indigo-600 ${SIZE_MAP[size] || SIZE_MAP.md}`} />
      {label ? <span className="text-sm font-medium text-slate-600">{label}</span> : null}
    </div>
  );
}
