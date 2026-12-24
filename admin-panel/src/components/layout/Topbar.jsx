import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconChevronRight, IconMenu, IconSearch } from '../ui/icons';

/**
 * Top bar: breadcrumb on the left, asset search on the right.
 *   crumbs: [{ label, to? }]   searchPath: where the search goes (omit to hide search)
 */
export default function Topbar({ crumbs = [], searchPath, onMenu }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const runSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `${searchPath}?q=${encodeURIComponent(q)}` : searchPath);
  };

  return (
    <header className="sticky top-0 z-30 flex h-[70px] items-center gap-4 border-b border-line bg-surface px-4 md:px-10">
      {onMenu && (
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="-ml-1 rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink lg:hidden"
        >
          <IconMenu size={22} />
        </button>
      )}

      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={`${crumb.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <IconChevronRight size={16} className="text-muted" />}
              {crumb.to && !last ? (
                <Link to={crumb.to} className="truncate text-muted hover:text-ink hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span className={`truncate ${last ? 'text-ink' : 'text-muted'}`}>{crumb.label}</span>
              )}
            </span>
          );
        })}
      </nav>

      <div className="flex-1" />

      {searchPath && (
        <form
          onSubmit={runSearch}
          className="hidden h-10 w-[300px] items-center gap-2 rounded-lg border border-field bg-surface px-3 transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 sm:flex"
        >
          <IconSearch size={18} className="text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tag, serial or name"
            aria-label="Search assets"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted/80 focus:outline-none"
          />
        </form>
      )}
    </header>
  );
}
