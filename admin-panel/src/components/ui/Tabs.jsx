/**
 * Segmented tabs (like All / Active / Suspended).
 *   items: [{ value, label, count? }]   value: current value   onChange(value)
 */
export default function Tabs({ items, value, onChange, className = '' }) {
  return (
    <div className={`inline-flex rounded-lg border border-field bg-surface p-0.5 ${className}`} role="tablist">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              active ? 'bg-canvas text-ink shadow-[inset_0_0_0_1px_var(--color-line)]' : 'text-muted hover:text-ink'
            }`}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={`rounded-full px-1.5 text-[11px] font-semibold ${
                  active ? 'bg-brand text-brand-ink' : 'bg-ink/8 text-muted'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
