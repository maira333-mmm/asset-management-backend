/** Gold eyebrow + large serif title + description, with optional actions on the right. */
export default function PageHeader({ eyebrow = 'Workspace', title, description, actions, className = '' }) {
  return (
    <div className={`mb-7 flex flex-wrap items-end justify-between gap-6 ${className}`}>
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-1 text-[13px] font-semibold text-gold-dark">{eyebrow}</p>}
        <h1 className="text-[2.5rem] leading-[1.1] text-ink">{title}</h1>
        {description && <p className="mt-2 leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
