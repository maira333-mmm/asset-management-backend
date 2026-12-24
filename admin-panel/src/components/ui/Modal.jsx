import { useEffect } from 'react';
import { IconClose } from './icons';

/**
 * Centered dialog. Closes on Escape or a click on the dimmed background.
 *   open, onClose, title, description, footer (buttons), size: sm | md | lg
 */
const WIDTHS = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

export default function Modal({ open = true, onClose, title, description, footer, size = 'md', children }) {
  useEffect(() => {
    if (!open || !onClose) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sidebar/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${WIDTHS[size] || WIDTHS.md} max-h-[90vh] overflow-y-auto rounded-[14px] bg-surface shadow-[0_24px_64px_rgba(15,23,42,0.28)]`}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            {title && <h2 className="text-2xl leading-tight text-ink">{title}</h2>}
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 rounded-lg p-1.5 text-muted hover:bg-canvas hover:text-ink"
            >
              <IconClose size={20} />
            </button>
          )}
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}
