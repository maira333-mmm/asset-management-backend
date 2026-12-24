import { useEffect, useMemo, useState } from 'react';
import { IconChevronRight } from './icons';

/** Splits rows into pages. Returns { pageRows, page, setPage, perPage, setPerPage, total }. */
export function usePagination(rows, initialPerPage = 25) {
  const list = Array.isArray(rows) ? rows : [];
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(initialPerPage);
  const pageCount = Math.max(1, Math.ceil(list.length / perPage));

  // If the list shrinks (search / filter), stay on a page that exists.
  useEffect(() => {
    if (page > pageCount - 1) setPage(0);
  }, [page, pageCount]);

  const pageRows = useMemo(() => list.slice(page * perPage, page * perPage + perPage), [list, page, perPage]);
  return { pageRows, page, setPage, perPage, setPerPage, total: list.length, pageCount };
}

/** "Rows per page: 25 ▾   1–4 of 4   ‹ ›" footer for tables. */
export default function Pagination({ page, setPage, perPage, setPerPage, total, pageCount, options = [10, 25, 50, 100] }) {
  const from = total === 0 ? 0 : page * perPage + 1;
  const to = Math.min(total, (page + 1) * perPage);
  return (
    <div className="flex flex-wrap items-center justify-end gap-x-8 gap-y-2 border-t border-line px-6 py-3 text-sm text-ink">
      <label className="flex items-center gap-2">
        <span className="text-muted">Rows per page:</span>
        <select
          value={perPage}
          onChange={(e) => {
            setPerPage(Number(e.target.value));
            setPage(0);
          }}
          className="rounded-md bg-transparent px-1 py-0.5 focus:outline-none"
        >
          {options.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <span>
        {from}–{to} of {total}
      </span>
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => setPage(page - 1)}
          disabled={page === 0}
          aria-label="Previous page"
          className="rounded-md p-1 text-muted hover:bg-canvas hover:text-ink disabled:opacity-30"
        >
          <IconChevronRight size={20} className="rotate-180" />
        </button>
        <button
          type="button"
          onClick={() => setPage(page + 1)}
          disabled={page >= pageCount - 1}
          aria-label="Next page"
          className="rounded-md p-1 text-muted hover:bg-canvas hover:text-ink disabled:opacity-30"
        >
          <IconChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
