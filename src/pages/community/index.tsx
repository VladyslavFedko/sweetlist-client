import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { CommunityFeed } from '@/widgets/community-feed';

export function CommunityPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const openId = params.get('recipe');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 leading-[1.4]">
        <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('community.title')}</h1>
        <p className="text-base text-ink-muted">{t('community.subtitle')}</p>
      </div>
      <CommunityFeed
        openId={openId}
        onOpenChange={(id) => {
          const next = new URLSearchParams(params);
          if (id) next.set('recipe', id);
          else next.delete('recipe');
          setParams(next, { replace: !id });
        }}
      />
    </div>
  );
}
