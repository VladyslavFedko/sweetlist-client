import { useTranslation } from 'react-i18next';
import { useUpdateMeMutation } from '@/entities/session';
import type { UpdateMePayload } from '@/entities/session';
import { useToast } from '@/shared/ui/Toast';

/** Saves a settings change; on failure the user is told and the UI keeps the previous value. */
export function useSettingsUpdate() {
  const { t } = useTranslation();
  const toast = useToast();
  const [updateMe, { isLoading }] = useUpdateMeMutation();

  const save = async (changes: UpdateMePayload): Promise<boolean> => {
    try {
      await updateMe(changes).unwrap();
      return true;
    } catch {
      toast(t('errors.UNKNOWN'));
      return false;
    }
  };

  return { save, isSaving: isLoading };
}
