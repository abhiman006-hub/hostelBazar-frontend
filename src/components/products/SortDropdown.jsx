import { ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/constants';

export default function SortDropdown({ value, onChange }) {
  return (
    <div className="relative flex items-center">
      <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field cursor-pointer appearance-none py-2.5 pl-9 pr-8 text-sm font-medium text-slate-700"
        aria-label="Sort products"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
