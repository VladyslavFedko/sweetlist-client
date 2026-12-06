import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/shared/lib/format';

/** "★ 4.8 (124)" with the "Оцінки кондитерів" caption; a hollow star when nobody has rated yet. */
export function RatingLine({ average, count }: { average: number; count: number }) {
  const { t, i18n } = useTranslation();
  return (
    <div className="flex items-center gap-2 text-[13px]">
      <span className={`text-[16px] leading-none ${count ? 'text-accent-pressed' : 'text-ink-muted'}`} aria-hidden>
        {count ? '★' : '☆'}
      </span>
      {count ? (
        <span className="text-ink">
          <span className="sr-only">{t('community.ratingSr', { value: formatNumber(average, i18n.language) })}</span>
          <span aria-hidden>
            {formatNumber(average, i18n.language)} ({count})
          </span>
        </span>
      ) : (
        <span className="text-ink-muted">{t('community.noRatings')}</span>
      )}
      <span className="ml-auto text-right text-ink-muted">{t('community.ratingLabel')}</span>
    </div>
  );
}
