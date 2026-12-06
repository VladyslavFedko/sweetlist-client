import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RecipeForm } from '@/features/recipe-form';
import { UpgradeDialog } from '@/features/upgrade-dialog';
import { EditorLayout } from '@/widgets/editor-layout';

export function RecipeCreatePage() {
  const { t } = useTranslation();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  return (
    <EditorLayout
      breadcrumb={t('editor.breadcrumbCreate')}
      backTo="/recipes"
      backLabel={t('editor.back')}
      title={t('editor.createTitle')}
      subtitle={t('editor.createSubtitle')}
    >
      <RecipeForm onRequestPremium={() => setUpgradeOpen(true)} />
      <UpgradeDialog open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </EditorLayout>
  );
}
