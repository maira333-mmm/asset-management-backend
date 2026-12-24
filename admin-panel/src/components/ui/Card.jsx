/** White panel with a thin border and rounded corners. */
export default function Card({ children, className = '', padded = true, ...props }) {
  return (
    <div className={`bg-surface border border-line rounded-[14px] ${padded ? 'p-6' : ''} ${className}`} {...props}>
      {children}
    </div>
  );
}

/**
 * Card with a header row: serif title, small subtitle (e.g. "48 assets in the register")
 * and an optional toolbar on the right (search box, filters, buttons). Body has no padding,
 * so tables run edge to edge.
 */
export function Panel({ title, subtitle, toolbar, children, className = '', bodyClassName = '' }) {
  return (
    <Card padded={false} className={`overflow-hidden ${className}`}>
      {(title || toolbar) && (
        <div className="flex flex-wrap items-start justify-between gap-4 px-6 pt-6 pb-4">
          <div className="min-w-0">
            {title && <h2 className="text-[1.2rem] leading-tight text-ink">{title}</h2>}
            {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          </div>
          {toolbar && <div className="flex flex-wrap items-center gap-3">{toolbar}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </Card>
  );
}
