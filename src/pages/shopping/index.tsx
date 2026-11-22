import { useTranslation } from 'react-i18next';
import { ShoppingList } from '@/widgets/shopping-list';

export function ShoppingPage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('shopping.title')}</h1>
        <p className="text-base text-ink-muted">{t('shopping.subtitle')}</p>
      </div>
      <ShoppingList />
    </div>
  );
}
