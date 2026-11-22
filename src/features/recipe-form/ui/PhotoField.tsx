import { ChefHat, ImagePlus, Trash2 } from 'lucide-react';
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

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-bold leading-[1.4] text-ink">{t('editor.photo')}</span>
      <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-r16 bg-accent-tint text-accent">
        {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <ChefHat size={40} aria-hidden />}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="inline-flex h-10 items-center gap-2 rounded-r12 bg-warm px-4 text-[13px] font-bold text-ink hover:bg-accent-tint"
        >
          <ImagePlus size={16} aria-hidden />
          {src ? t('editor.changePhoto') : t('editor.addPhoto')}
        </button>
        {src && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex h-10 items-center gap-2 rounded-r12 px-4 text-[13px] font-bold text-ink-muted hover:bg-warm"
          >
            <Trash2 size={16} aria-hidden />
            {t('editor.removePhoto')}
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
