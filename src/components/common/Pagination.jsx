import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-1.5"
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="btn-secondary px-3 py-2 text-xs sm:text-sm"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Previous</span>
      </button>

      {start > 1 ? (
        <>
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className="h-9 min-w-[2.25rem] rounded-xl px-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200/70"
          >
            1
          </button>
          {start > 2 ? <span className="px-1 text-slate-400">…</span> : null}
        </>
      ) : null}

      {pages.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onPageChange(num)}
          aria-current={num === page ? 'page' : undefined}
          className={`h-9 min-w-[2.25rem] rounded-xl px-2.5 text-sm font-semibold transition-colors ${
            num === page
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          {num}
        </button>
      ))}

      {end < totalPages ? (
        <>
          {end < totalPages - 1 ? <span className="px-1 text-slate-400">…</span> : null}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            className="h-9 min-w-[2.25rem] rounded-xl px-2.5 text-sm font-medium text-slate-600 hover:bg-slate-200/70"
          >
            {totalPages}
          </button>
        </>
      ) : null}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="btn-secondary px-3 py-2 text-xs sm:text-sm"
        aria-label="Next page"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
