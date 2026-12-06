import { ImagePlus } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { assetUrl } from '@/shared/config/env';

interface PhotoFieldProps {
  existingUrl: string | null;
  file: File | null;
  removed: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
}

const MAX_BYTES = 10 * 1024 * 1024; // backend limit

export function PhotoField({ existingUrl, file, removed, onPick, onRemove }: PhotoFieldProps) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const src = preview ?? (removed ? null : assetUrl(existingUrl));
  const pick = () => input.current?.click();

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] text-ink">{t('editor.photo')}</span>

      {src ? (
        <div className="h-52 overflow-hidden rounded-r16 bg-accent-tint">
          <img src={src} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          className="flex h-52 flex-col items-center justify-center gap-2 rounded-r16 bg-accent-tint text-accent hover:opacity-90"
        >
          <ImagePlus size={32} aria-hidden />
          <span className="text-base font-bold text-ink">{t('editor.addPhoto')}</span>
        </button>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={pick}
          className="flex h-12 flex-1 items-center justify-center rounded-r12 bg-warm px-5 text-base font-bold text-ink hover:bg-accent-tint"
        >
          {src ? t('editor.replacePhoto') : t('editor.addPhoto')}
        </button>
        {src && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={t('editor.removePhoto')}
            title={t('editor.removePhoto')}
            className="flex size-12 shrink-0 items-center justify-center rounded-r12 bg-warm text-base font-bold text-danger hover:bg-accent-tint"
          >
            ×
          </button>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = '';
          if (picked && picked.size <= MAX_BYTES) onPick(picked);
        }}
      />
      <p className="text-[13px] text-ink-muted">{t('editor.photoHint')}</p>
    </div>
  );
}
