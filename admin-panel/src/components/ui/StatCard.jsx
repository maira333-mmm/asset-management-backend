/**
 * Counter tile: label, big number, optional icon and small hint underneath.
 * tone colours the icon badge: brand | success | info | warning | danger | gold
 */
const ICON_TONES = {
  brand: 'bg-brand/10 text-brand',
  success: 'bg-success/10 text-success',
  info: 'bg-info/10 text-info',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  gold: 'bg-gold/15 text-gold-dark',
};

export default function StatCard({ label, value, icon: Icon, tone = 'brand', hint, onClick, active = false }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full rounded-[14px] border bg-surface p-5 text-left transition-all ${
        active ? 'border-brand ring-2 ring-brand/15' : 'border-line'
      } ${onClick ? 'hover:border-brand/50 hover:shadow-sm' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        {Icon && (
          <span className={`grid h-9 w-9 place-items-center rounded-lg ${ICON_TONES[tone] || ICON_TONES.brand}`}>
            <Icon size={19} />
          </span>
        )}
      </div>
      <p className="mt-1 font-heading text-[2.1rem] leading-none text-ink">{value ?? '—'}</p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </Tag>
  );
}
