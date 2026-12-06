import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Tailwind max-width class, e.g. `max-w-[560px]`. */
  widthClass?: string;
  /** For dialogs that draw their own header/close control. */
  hideClose?: boolean;
}

/**
 * Dialog from the design: an "elevated" surface (white in the light theme, #2a2a2a in the dark one),
 * 24px radius and padding, a warm "×" button on its own row and a dimmed backdrop.
 */
export function Modal({ open, onClose, title, children, widthClass = 'max-w-[520px]', hideClose }: ModalProps) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,20,20,0.32)] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-r24 bg-elevated p-6 shadow-dock outline-none ${widthClass}`}
      >
        {!hideClose && (
          <div className="mb-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="flex h-12 min-w-[42px] items-center justify-center rounded-r12 bg-warm px-4 text-base font-bold text-ink hover:bg-accent-tint"
            >
              ×
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
