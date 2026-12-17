/**
 * Single Source of Truth for Travel Countdown Calculations.
 * 
 * Compares departure calendar date directly against today's date at local midnight (00:00:00)
 * to eliminate hour-boundary off-by-one errors across the dashboard, workspace,
 * and reminder notifications.
 */

import { AppLang, detectLangFromPath } from '../i18n/config';

export interface DepartureCountdownResult {
  daysRemaining: number;
  isToday: boolean;
  isTomorrow: boolean;
  isPast: boolean;
  formattedCountdown: string;
}

export function getDaysUntilDeparture(departureDate?: string, _departureTime?: string): number {
  if (!departureDate) return 0;
  const [year, month, day] = departureDate.split('-').map(Number);
  if (!year || !month || !day) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(year, month - 1, day);
  target.setHours(0, 0, 0, 0);

  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function computeDepartureCountdown(
  departureDate?: string,
  departureTime?: string,
  lang?: AppLang
): DepartureCountdownResult {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';

  if (!departureDate) {
    return {
      daysRemaining: 999,
      isToday: false,
      isTomorrow: false,
      isPast: false,
      formattedCountdown: isZh ? '尚未设置出发日期' : isFr ? 'Aucun départ défini' : 'No departure set'
    };
  }

  const days = getDaysUntilDeparture(departureDate, departureTime);

  if (days < 0) {
    const abs = Math.abs(days);
    return {
      daysRemaining: days,
      isToday: false,
      isTomorrow: false,
      isPast: true,
      formattedCountdown: isZh
        ? `已于 ${abs} 天前出发`
        : isFr
          ? `Départ il y a ${abs} jour${abs === 1 ? '' : 's'}`
          : `Departed ${abs} day${abs === 1 ? '' : 's'} ago`
    };
  }

  if (days === 0) {
    return {
      daysRemaining: 0,
      isToday: true,
      isTomorrow: false,
      isPast: false,
      formattedCountdown: isZh ? '今日出发' : isFr ? 'DÉPART AUJOURD’HUI' : 'DEPARTING TODAY'
    };
  }

  if (days === 1) {
    return {
      daysRemaining: 1,
      isToday: false,
      isTomorrow: true,
      isPast: false,
      formattedCountdown: isZh ? '距出发还有 1 天' : isFr ? '1 JOUR AVANT LE DÉPART' : '1 DAY UNTIL DEPARTURE'
    };
  }

  return {
    daysRemaining: days,
    isToday: false,
    isTomorrow: false,
    isPast: false,
    formattedCountdown: isZh
      ? `距出发还有 ${days} 天`
      : isFr
        ? `${days} JOURS AVANT LE DÉPART`
        : `${days} DAYS UNTIL DEPARTURE`
  };
}
