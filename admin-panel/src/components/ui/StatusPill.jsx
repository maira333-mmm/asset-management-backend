/** Coloured pill for a status value (Available, Assigned, Pending, Rejected, Active ...). */
const TONES = {
  success: 'bg-success/12 text-success',
  info: 'bg-info/12 text-info',
  warning: 'bg-warning/12 text-warning',
  danger: 'bg-danger/12 text-danger',
  neutral: 'bg-ink/8 text-muted',
  brand: 'bg-brand/12 text-brand',
};

const STATUS_TONE = {
  active: 'success',
  available: 'success',
  approved: 'success',
  approved_by_rm: 'success',
  approved_by_admin: 'success',
  completed: 'success',
  returned: 'success',
  paid: 'success',
  assigned: 'info',
  'in use': 'info',
  approved_by_manager: 'info',
  forwarded: 'info',
  pending: 'warning',
  'under maintenance': 'warning',
  maintenance: 'warning',
  'needs repair': 'warning',
  suspended: 'danger',
  rejected: 'danger',
  cancelled: 'danger',
  lost: 'danger',
  damaged: 'danger',
  unpaid: 'danger',
};

/** "Approved_By_Manager" -> "Approved by Manager" */
export const prettyStatus = (value) =>
  String(value ?? '')
    .replace(/_/g, ' ')
    .replace(/\bBy\b/g, 'by')
    .trim();

export const statusTone = (value) => STATUS_TONE[String(value ?? '').trim().toLowerCase()] || 'neutral';

export default function StatusPill({ status, tone, children, className = '' }) {
  const label = children ?? prettyStatus(status);
  if (!label) return <span className="text-muted">—</span>;
  const t = tone || statusTone(status);
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${
        TONES[t] || TONES.neutral
      } ${className}`}
    >
      {label}
    </span>
  );
}
