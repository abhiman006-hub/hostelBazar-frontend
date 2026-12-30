import { PRODUCT_CATEGORIES } from '../../utils/constants';

export default function CategoryFilter({ selected, onSelect }) {
  return (
    <div
      className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
      role="tablist"
      aria-label="Filter by category"
    >
      <button
        type="button"
        role="tab"
        aria-selected={!selected}
        onClick={() => onSelect('')}
        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
          !selected
            ? 'bg-slate-900 text-white shadow-sm'
            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
        }`}
      >
        All Items
      </button>
      {PRODUCT_CATEGORIES.map((category) => {
        const isActive = selected === category;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(isActive ? '' : category)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              isActive
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
