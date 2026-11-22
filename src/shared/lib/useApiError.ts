import { useTranslation } from 'react-i18next';
import { parseApiError } from '@/shared/api/errors';

/** Returns a function that turns an RTK Query error into a translated message. */
export function useApiError() {
  const { t } = useTranslation();
  return (err: unknown) => {
    const { code } = parseApiError(err);
    return t([`errors.${code}`, 'errors.UNKNOWN']);
  };
}
