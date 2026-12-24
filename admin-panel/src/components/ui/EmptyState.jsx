import { IconInbox } from './icons';

/** Friendly "nothing here" block used inside panels. */
export default function EmptyState({ title = 'Nothing here yet', text, icon: Icon = IconInbox, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-canvas text-muted">
        <Icon size={24} />
      </span>
      <p className="mt-3 font-medium text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
