/**
 * Utility for checking Passport Expiry against the 6-Month Passport Validity Rule.
 * Many international destinations (EU / Schengen area, UK, Japan, Mexico, Caribbean, etc.)
 * require a traveler's passport to remain valid for at least 3 to 6 months beyond the planned departure or return date.
 */

import { AppLang, detectLangFromPath } from '../i18n/config';

export interface PassportValidityResult {
  hasWarning: boolean;
  isExpired: boolean;
  message: string | null;
  daysRemaining?: number;
}

export function checkPassportValidity(
  passportExpiryDate?: string | null,
  returnTripDate?: string | null,
  departureDate?: string | null,
  lang?: AppLang
): PassportValidityResult {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';

  if (!passportExpiryDate || !passportExpiryDate.trim()) {
    return { hasWarning: false, isExpired: false, message: null };
  }

  const targetDateStr = returnTripDate?.trim() || departureDate?.trim();

  const expiry = new Date(passportExpiryDate.trim() + 'T00:00:00');
  if (isNaN(expiry.getTime())) {
    return { hasWarning: false, isExpired: false, message: null };
  }

  const comparisonDate = targetDateStr
    ? new Date(targetDateStr + 'T00:00:00')
    : new Date();

  if (isNaN(comparisonDate.getTime())) {
    return { hasWarning: false, isExpired: false, message: null };
  }

  const diffMs = expiry.getTime() - comparisonDate.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const locale = isZh ? 'zh-CN' : isFr ? 'fr-CA' : 'en-CA';
  const formattedExpiry = expiry.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const formattedTarget = comparisonDate.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const targetLabel = isZh
    ? (returnTripDate ? '返程日期' : departureDate ? '出发日期' : '出行日期')
    : isFr
      ? (returnTripDate ? 'date de retour' : departureDate ? 'date de départ' : 'date du voyage')
      : (returnTripDate ? 'return date' : departureDate ? 'departure date' : 'travel date');

  if (diffDays <= 0) {
    return {
      hasWarning: true,
      isExpired: true,
      daysRemaining: diffDays,
      message: isZh
        ? `护照已失效：您的护照将于 ${formattedExpiry} 到期，早于您的${targetLabel}（${formattedTarget}）。请务必在出行前办理换发。`
        : isFr
          ? `Passeport expiré : votre passeport expire le ${formattedExpiry}, avant votre ${targetLabel} (${formattedTarget}). Renouvelez votre passeport avant de voyager.`
          : `Passport Expired: Your passport expires on ${formattedExpiry}, before your ${targetLabel} (${formattedTarget}). You must renew your passport before traveling.`
    };
  }

  if (diffDays < 183) {
    const monthsRemaining = Math.max(1, Math.round(diffDays / 30.5));
    return {
      hasWarning: true,
      isExpired: false,
      daysRemaining: diffDays,
      message: isZh
        ? `护照 6 个月有效期规则：您的护照将于 ${formattedExpiry} 到期（距离${targetLabel} ${formattedTarget} 约剩 ${diffDays} 天 / ~${monthsRemaining} 个月）。许多国际目的地（欧盟/申根区、英国、加勒比及亚洲）要求护照有效期自行程结束起至少剩余 6 个月。`
        : isFr
          ? `Règle des 6 mois de validité : votre passeport expire le ${formattedExpiry} (environ ${diffDays} jours / ~${monthsRemaining} mois après votre ${targetLabel} du ${formattedTarget}). Plusieurs destinations (UE / Schengen, R.-U., Caraïbes, Asie) exigent au moins 6 mois de validité.`
          : `6-Month Passport Validity Rule: Your passport expires on ${formattedExpiry} (approx ${diffDays} days / ~${monthsRemaining} month${monthsRemaining === 1 ? '' : 's'} after your ${targetLabel} of ${formattedTarget}). Many international destinations (EU / Schengen, UK, Caribbean, Asia) require at least 6 months of validity beyond your stay.`
    };
  }

  return {
    hasWarning: false,
    isExpired: false,
    daysRemaining: diffDays,
    message: null
  };
}
