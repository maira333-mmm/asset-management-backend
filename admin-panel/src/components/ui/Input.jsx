/**
 * Form fields in the Ledgerline style. The default export keeps the old API
 * (<Input label="Name" ... />) so existing pages keep working.
 */
export const fieldClass =
  'w-full h-11 rounded-lg border border-field bg-surface px-3.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60';

export function Label({ htmlFor, children, className = '' }) {
  return (
    <label htmlFor={htmlFor} className={`block text-sm font-medium text-ink mb-1.5 ${className}`}>
      {children}
    </label>
  );
}

export default function Input({ label, hint, className = '', wrapperClassName = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className={`mb-3 w-full ${wrapperClassName}`}>
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <input id={inputId} className={`${fieldClass} ${className}`} {...props} />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Select({ label, hint, className = '', wrapperClassName = '', id, children, ...props }) {
  const selectId = id || props.name;
  return (
    <div className={`mb-3 w-full ${wrapperClassName}`}>
      {label && <Label htmlFor={selectId}>{label}</Label>}
      <select id={selectId} className={`${fieldClass} pr-8 ${className}`} {...props}>
        {children}
      </select>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Textarea({ label, hint, className = '', wrapperClassName = '', id, ...props }) {
  const areaId = id || props.name;
  return (
    <div className={`mb-3 w-full ${wrapperClassName}`}>
      {label && <Label htmlFor={areaId}>{label}</Label>}
      <textarea
        id={areaId}
        className={`${fieldClass} h-auto min-h-24 py-2.5 leading-relaxed ${className}`}
        {...props}
      />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
