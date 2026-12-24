/**
 * Animated notifications (replaces the browser's alert()).
 *   notify.success('Asset created')     green, tick draws itself
 *   notify.error('Failed to save')      red, cross draws itself
 *   notify.warning('Please pick one')   amber, for things the user must fix
 *   notify.info('Heads up')             teal
 * Options: { title, duration } — title defaults per type.
 * Shown by the <Toaster /> in main.jsx (react-hot-toast). Hover pauses it; × closes it.
 */
import toast from 'react-hot-toast';
import { IconClose } from './icons';

const TONES = {
  success: { title: 'Done', badge: 'bg-success/12 text-success', bar: 'bg-success', duration: 3500 },
  error: { title: 'Something went wrong', badge: 'bg-danger/12 text-danger', bar: 'bg-danger', duration: 6000 },
  warning: { title: 'Please check', badge: 'bg-warning/12 text-warning', bar: 'bg-warning', duration: 5000 },
  info: { title: 'Note', badge: 'bg-brand/12 text-brand', bar: 'bg-brand', duration: 4000 },
};

/** Icon whose strokes "draw" themselves in. */
function AnimatedIcon({ tone }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'll-toast-draw',
  };
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      {tone === 'success' && <path d="M5 12.5l4.5 4.5L19 7.5" {...common} />}
      {tone === 'error' && <path d="M7 7l10 10M17 7L7 17" {...common} />}
      {tone === 'warning' && (
        <>
          <path d="M12 6v8" {...common} />
          <path d="M12 18h.01" {...common} strokeWidth={3.4} />
        </>
      )}
      {tone === 'info' && (
        <>
          <path d="M12 11v7" {...common} />
          <path d="M12 6.5h.01" {...common} strokeWidth={3.4} />
        </>
      )}
    </svg>
  );
}

function ToastCard({ t, tone, title, message, duration }) {
  const style = TONES[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={`group relative w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-line bg-surface shadow-[0_16px_40px_rgba(15,23,42,0.18)] ${
        t.visible ? 'll-toast-enter' : 'll-toast-leave'
      }`}
    >
      <div className="flex items-start gap-3 p-4 pr-11">
        <span className={`ll-toast-icon grid h-9 w-9 shrink-0 place-items-center rounded-full ${style.badge}`}>
          <AnimatedIcon tone={tone} />
        </span>
        <div className="min-w-0 pt-0.5">
          <p className="text-[15px] font-semibold text-ink">{title}</p>
          {message && <p className="mt-0.5 text-sm break-words text-muted">{message}</p>}
        </div>
      </div>
      <button
        type="button"
        onClick={() => toast.dismiss(t.id)}
        aria-label="Close notification"
        className="absolute top-2.5 right-2.5 rounded-md p-1 text-muted transition-colors hover:bg-canvas hover:text-ink"
      >
        <IconClose size={18} />
      </button>
      <span
        className={`ll-toast-progress absolute bottom-0 left-0 h-[3px] w-full origin-left ${style.bar}`}
        style={{ animationDuration: `${duration}ms` }}
      />
    </div>
  );
}

const show = (tone) => (message, options = {}) => {
  const duration = options.duration ?? TONES[tone].duration;
  const title = options.title ?? TONES[tone].title;
  const text = message === undefined || message === null ? '' : String(message);
  return toast.custom((t) => <ToastCard t={t} tone={tone} title={title} message={text} duration={duration} />, {
    duration,
    id: options.id,
  });
};

export const notify = {
  success: show('success'),
  error: show('error'),
  warning: show('warning'),
  info: show('info'),
  dismiss: toast.dismiss,
};

export default notify;
