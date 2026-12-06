import { createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type ShowToast = (message: string) => void;
const ToastContext = createContext<ShowToast>(() => undefined);

/** Toast from the design: a card on the canvas surface with a tinted check badge and a dismiss button. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setMessage(null);
  }, []);

  const show = useCallback<ShowToast>((text) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 4000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-8" aria-live="polite">
        {message && (
          <div role="status" className="pointer-events-auto flex w-full max-w-[440px] items-center gap-3 rounded-r16 bg-canvas p-4 shadow-dock">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-tint text-accent">
              <Check size={20} aria-hidden />
            </span>
            <p className="min-w-0 flex-1 text-base font-bold leading-[1.4] text-ink">{message}</p>
            <button type="button" onClick={dismiss} aria-label={t('common.close')} className="shrink-0 rounded-r8 p-1 text-ink-muted hover:text-ink">
              <X size={20} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
