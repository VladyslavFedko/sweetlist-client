import type { TFunction } from 'i18next';
import { formatNumber } from '@/shared/lib/format';
import type { IngredientUnit } from '../model/types';

/** 150 -> "2 год 30 хв" / "2 h 30 min". */
export function formatDuration(totalMinutes: number, t: TFunction): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];
  if (hours) parts.push(t('time.hours', { count: hours }));
  if (minutes || !hours) parts.push(t('time.minutes', { count: minutes }));
  return parts.join(' ');
}

/** 180 -> "180 °C" (the unit symbol is the same in both languages). */
export function formatTemperature(celsius: number): string {
  return `${celsius} °C`;
}

/** 500, 'g' -> "500 г". */
export function formatAmount(quantity: number, unit: IngredientUnit, t: TFunction, locale: string): string {
  return `${formatNumber(quantity, locale)} ${t(`units.${unit}`)}`;
}
