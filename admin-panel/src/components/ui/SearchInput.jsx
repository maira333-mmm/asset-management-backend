import { IconSearch } from './icons';

/** Search box with a magnifier icon. */
export default function SearchInput({ value, onChange, placeholder = 'Search', className = '', ...props }) {
  return (
    <label
      className={`flex h-10 w-full items-center gap-2 rounded-lg border border-field bg-surface px-3 text-sm transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 sm:w-64 ${className}`}
    >
      <IconSearch size={18} className="text-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-ink placeholder:text-muted/80 focus:outline-none"
        {...props}
      />
    </label>
  );
}
