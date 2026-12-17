import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  Bell, 
  X, 
  Check, 
  Trash2, 
  ExternalLink, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Settings, 
  AlertCircle,
  Luggage,
  Sparkles,
  Mail
} from 'lucide-react';
import { InAppNotification, Trip } from '../types/travel';
import { 
  getNotificationPreferences, 
  saveNotificationPreferences, 
  NotificationPreferences, 
  markNotificationAsRead, 
  markAllNotificationsAsRead, 
  dismissNotification,
  SentDepartureMarkInfo,
  FailedDepartureMarkInfo,
  ScheduledDepartureAlert,
  computeDepartureAlertSchedule
} from '../utils/notifications';
import { trackEvent } from '../utils/analytics';
import { useLanguage } from '../i18n/LanguageContext';
import { AppLang } from '../i18n/config';
import { getDaysUntilDeparture } from '../utils/countdown';

export interface LocalizedInAppNotification extends InAppNotification {
  duplicateIds?: string[];
  daysRemaining?: number | null;
}

function normalizeTripIdentityForAlert(tripName: string, destination?: string, departureDate?: string): string {
  const raw = `${tripName || ''}::${destination || ''}`
    .toLowerCase()
    .replace(/\blondres\b|伦敦/g, 'london')
    .replace(/多伦多/g, 'toronto')
    .replace(/\s+/g, ' ')
    .trim();
  const datePart = (departureDate || '').slice(0, 10);
  return `${raw}::${datePart}`;
}

export function localizeDemoTripNameForDisplay(tripName: string, isFr: boolean, isZh = false): string {
  if (!tripName) return tripName;
  if (isZh) {
    return tripName.replace(
      /(?:Toronto|多伦多)\s*\(YYZ\)\s*→\s*(?:London|Londres|伦敦)\s*\(LHR\)/i,
      '多伦多 (YYZ) → 伦敦 (LHR)'
    );
  }
  if (isFr) {
    return tripName.replace(
      /(?:Toronto|多伦多)\s*\(YYZ\)\s*→\s*(?:London|Londres|伦敦)\s*\(LHR\)/i,
      'Toronto (YYZ) → Londres (LHR)'
    );
  }
  return tripName.replace(
    /(?:Toronto|多伦多)\s*\(YYZ\)\s*→\s*(?:London|Londres|伦敦)\s*\(LHR\)/i,
    'Toronto (YYZ) → London (LHR)'
  );
}

function buildLocalizedNotificationCopy(
  trip: Trip,
  trigger: InAppNotification['trigger'],
  daysRemaining: number,
  isFr: boolean,
  isZh = false
): Pick<InAppNotification, 'title' | 'message' | 'actionLabel' | 'targetTab'> {
  const carrierWord = isZh
    ? (trip.travelType === 'PLANE' || !trip.travelType ? '航空公司' : '承运商')
    : isFr
      ? (trip.travelType === 'PLANE' || !trip.travelType ? 'compagnie aérienne' : 'transporteur')
      : (trip.travelType === 'PLANE' || !trip.travelType ? 'airline' : 'carrier');
  const terminalWord = isZh
    ? (trip.travelType === 'PLANE' || !trip.travelType ? '机场' : trip.travelType === 'TRAIN' ? '火车站' : trip.travelType === 'CRUISE' ? '邮轮码头' : trip.travelType === 'BUS' ? '长途汽车站' : '公路出行')
    : isFr
      ? (trip.travelType === 'PLANE' || !trip.travelType ? 'l’aéroport' : trip.travelType === 'TRAIN' ? 'la gare' : trip.travelType === 'CRUISE' ? 'le terminal de croisière' : trip.travelType === 'BUS' ? 'le terminus d’autobus' : 'la route')
      : (trip.travelType === 'PLANE' || !trip.travelType ? 'airport' : trip.travelType === 'TRAIN' ? 'train station' : trip.travelType === 'CRUISE' ? 'cruise terminal' : trip.travelType === 'BUS' ? 'bus terminal' : 'road');

  const safeDays = Math.max(0, daysRemaining);
  const dayLabel = isFr ? (safeDays === 1 ? 'jour' : 'jours') : (safeDays === 1 ? 'day' : 'days');
  const dayTitleLabel = isFr ? (safeDays === 1 ? 'jour' : 'jours') : (safeDays === 1 ? 'Day' : 'Days');
  const destLabel = localizeDemoTripNameForDisplay(trip.destinationCity || trip.name, isFr, isZh);

  if (trigger === '14_DAYS') {
    return {
      title: isZh
        ? `距离出发还有 ${safeDays} 天：${destLabel}`
        : isFr
          ? `${safeDays} ${dayTitleLabel} avant le départ : ${destLabel}`
          : `${safeDays} ${dayTitleLabel} Until Departure: ${destLabel}`,
      message: isZh
        ? `距离您出发还有 ${safeDays} 天。现在正是核对${carrierWord}行李额度并开始整理打包清单的好时机。`
        : isFr
          ? `Votre départ est dans ${safeDays} ${dayLabel}. C’est le bon moment pour vérifier la franchise de bagages de votre ${carrierWord} et commencer votre liste de vérification des bagages.`
          : `Your departure is ${safeDays} ${dayLabel} away. Now is a great time to review your ${carrierWord} baggage allowance and begin preparing your packing list.`,
      actionLabel: isZh ? '查看我的行程' : isFr ? 'Revoir mon voyage' : 'Review My Trip',
      targetTab: 'Overview'
    };
  }
  if (trigger === '7_DAYS') {
    return {
      title: isZh
        ? `距离出发还有 ${safeDays} 天：还剩最后一周！`
        : isFr
          ? `${safeDays} ${dayTitleLabel} avant le départ : dernière semaine !`
          : `${safeDays} ${dayTitleLabel} Until Departure: One Week to Travel!`,
      message: isZh
        ? `距离您出发还有 ${safeDays} 天。请核对行李重量、尺寸以及${carrierWord}的行李限制规定。`
        : isFr
          ? `Votre départ est dans ${safeDays} ${dayLabel}. Vérifiez le poids, les dimensions et les restrictions de votre ${carrierWord}.`
          : `Your departure is ${safeDays} ${dayLabel} away. Check your luggage weights, dimensions, and ${carrierWord} baggage restrictions.`,
      actionLabel: isZh ? '检查我的行李' : isFr ? 'Vérifier mes bagages' : 'Check My Luggage',
      targetTab: 'Luggage'
    };
  }
  if (trigger === '3_DAYS') {
    return {
      title: isZh
        ? `距离出发还有 ${safeDays} 天：完成最终打包！`
        : isFr
          ? `${safeDays} ${dayTitleLabel} avant le départ : finalisez vos valises !`
          : `${safeDays} ${dayTitleLabel} Until Departure: Finalize Packing!`,
      message: isZh
        ? `距离出发仅剩 ${safeDays} 天。请完成打包检查清单，并确认行李重量与尺寸符合${carrierWord}要求。`
        : isFr
          ? `Votre départ approche (${safeDays} ${dayLabel}). Complétez votre liste de vérification des bagages et assurez-vous de respecter les limites de votre ${carrierWord}.`
          : `Your trip is only ${safeDays} ${dayLabel} away. Complete your packing checklist and make sure your luggage is within your ${carrierWord}'s limits.`,
      actionLabel: isZh ? '完成打包核对' : isFr ? 'Terminer mes valises' : 'Complete My Packing',
      targetTab: 'Checklist'
    };
  }

  const departurePassText = isZh
    ? (!trip.travelType || trip.travelType === 'PLANE'
        ? '请准备好登机牌、带照片的身份证件/护照及随身必需品。'
        : trip.travelType === 'CRUISE'
          ? '请准备好邮轮登船文件、护照及随身必需品。'
          : trip.travelType === 'TRAIN'
            ? '请准备好火车票、带照片的身份证件及随身必需品。'
            : trip.travelType === 'BUS'
              ? '请准备好车票、带照片的身份证件及随身必需品。'
              : '请准备好驾驶证、行驶证及自驾必备物品。')
    : isFr
      ? (!trip.travelType || trip.travelType === 'PLANE'
          ? 'Gardez votre carte d’embarquement, pièce d’identité avec photo et essentiels à portée de main.'
          : trip.travelType === 'CRUISE'
            ? 'Gardez vos documents d’embarquement de croisière, passeport et essentiels à portée de main.'
            : trip.travelType === 'TRAIN'
              ? 'Gardez votre billet de train, pièce d’identité avec photo et essentiels à portée de main.'
              : trip.travelType === 'BUS'
                ? 'Gardez votre billet d’autobus, pièce d’identité avec photo et essentiels à portée de main.'
                : 'Gardez votre permis de conduire, immatriculation et essentiels de route à portée de main.')
      : (!trip.travelType || trip.travelType === 'PLANE'
          ? 'Have your boarding pass, photo ID, and essentials ready.'
          : trip.travelType === 'CRUISE'
            ? 'Have your cruise embarkation docs, passport, and essentials ready.'
            : trip.travelType === 'TRAIN'
              ? 'Have your rail ticket, photo ID, and essentials ready.'
              : trip.travelType === 'BUS'
                ? 'Have your bus ticket, photo ID, and essentials ready.'
                : 'Have your driver’s license, registration, and road essentials ready.');

  return {
    title: isZh
      ? (safeDays === 0 ? '今天就是出发日！' : '距离出发还有 1 天：行前最终核对')
      : isFr
        ? (safeDays === 0 ? 'C’est le jour du départ !' : '1 jour avant le départ : vérification finale')
        : (safeDays === 0 ? 'Today is Departure Day!' : '1 Day Until Departure: Final Check'),
    message: isZh
      ? (safeDays === 0
          ? `祝您前往 ${destLabel} 旅途平安！${departurePassText}`
          : trip.travelType === 'CAR'
            ? '您的自驾行程明天就要出发了！出发前请再次核对打包清单、后备箱空间与出行证件。'
            : `您的行程明天出发！前往${terminalWord}前，请再次核对打包清单、行李限制与旅行证件。`)
      : isFr
        ? (safeDays === 0
            ? `Bon voyage vers ${destLabel} ! ${departurePassText}`
            : trip.travelType === 'CAR'
              ? 'Votre escapade routière commence demain ! Passez en revue votre liste, l’espace coffre et vos documents avant de partir.'
              : `Votre voyage est demain ! Vérifiez votre liste de vérification des bagages, vos restrictions et vos documents avant de vous rendre à ${terminalWord}.`)
        : (safeDays === 0
            ? `Safe travels to ${destLabel}! ${departurePassText}`
            : trip.travelType === 'CAR'
              ? 'Your road trip starts tomorrow! Review your packing checklist, cargo space, and travel documents before heading out.'
              : `Your trip is tomorrow! Review your packing checklist, luggage restrictions, and travel documents before heading to the ${terminalWord}.`),
    actionLabel: isZh ? '查看出发准备度' : isFr ? 'Vérifier mon indice de préparation' : 'Review My Travel Readiness',
    targetTab: 'Documents'
  };
}

export function localizeAndDedupeNotifications(
  rawNotifications: InAppNotification[],
  trips: Trip[],
  lang: AppLang
): LocalizedInAppNotification[] {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const tripsById = new Map(trips.map((t) => [t.id, t]));
  const dedupeMap = new Map<string, LocalizedInAppNotification>();

  for (const raw of rawNotifications) {
    const trip = tripsById.get(raw.tripId);
    if (!trip || trip.isArchived) continue;

    const daysRemaining = trip.departureDate
      ? getDaysUntilDeparture(trip.departureDate, trip.departureTime)
      : null;

    if (daysRemaining !== null && daysRemaining < 0) continue;

    const fallbackDays =
      raw.trigger === '14_DAYS' ? 14 : raw.trigger === '7_DAYS' ? 7 : raw.trigger === '3_DAYS' ? 3 : 1;
    const effectiveDays = daysRemaining ?? fallbackDays;
    const copy = buildLocalizedNotificationCopy(trip, raw.trigger, effectiveDays, isFr, isZh);
    const displayTripName = localizeDemoTripNameForDisplay(trip.name || raw.tripName, isFr, isZh);
    const dedupeKey = `${normalizeTripIdentityForAlert(
      trip.name || raw.tripName,
      trip.destinationCity,
      trip.departureDate
    )}::${raw.trigger}`;

    const existing = dedupeMap.get(dedupeKey);
    if (existing) {
      const ids = Array.from(new Set([...(existing.duplicateIds || [existing.id]), raw.id]));
      existing.duplicateIds = ids;
      existing.isRead = existing.isRead && raw.isRead;
      if (trip.isDemo === false && !existing.isRead) {
        existing.tripId = trip.id;
      }
    } else {
      dedupeMap.set(dedupeKey, {
        ...raw,
        tripName: displayTripName,
        title: copy.title,
        message: copy.message,
        actionLabel: copy.actionLabel,
        targetTab: copy.targetTab,
        duplicateIds: [raw.id],
        daysRemaining
      });
    }
  }

  return Array.from(dedupeMap.values()).sort((a, b) => {
    const da = a.daysRemaining ?? 999;
    const db = b.daysRemaining ?? 999;
    if (da !== db) return da - db;
    return Number(a.isRead) - Number(b.isRead);
  });
}

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: InAppNotification[];
  onSelectNotificationAction: (notification: InAppNotification) => void;
  onRefreshNotifications: () => void;
  trips?: Trip[];
  userEmail?: string;
  sentMarks?: Record<string, SentDepartureMarkInfo>;
  failedMarks?: Record<string, FailedDepartureMarkInfo>;
  onRefreshSchedule?: () => void;
}

export function resolveNotificationDisplayStatus(
  item: ScheduledDepartureAlert,
  nowMs = Date.now()
): ScheduledDepartureAlert['status'] {
  if (item.status === 'SENT' || item.status === 'FAILED') {
    return item.status;
  }
  const scheduledMs = Date.parse(item.scheduledAtIso);
  const departureMs = Date.parse(item.departureIso);
  if (
    item.status === 'MISSED' ||
    item.status === 'PAST' ||
    (Number.isFinite(scheduledMs) && scheduledMs <= nowMs) ||
    (Number.isFinite(departureMs) && departureMs <= nowMs)
  ) {
    return 'MISSED';
  }
  return item.status;
}

export function getRemindersHeaderStatus(params: {
  isFr: boolean;
  isZh?: boolean;
  unreadCount: number;
  notificationsCount: number;
  scheduledAlerts: ScheduledDepartureAlert[];
}): string {
  const { isFr, isZh = false, unreadCount, notificationsCount, scheduledAlerts } = params;
  const scheduledActiveCount = scheduledAlerts.filter((a) => a.status === 'SCHEDULED').length;
  const awaitingSignInCount = scheduledAlerts.filter((a) => a.status === 'NO_EMAIL').length;
  const pastWindowCount = scheduledAlerts.filter((a) => a.status === 'MISSED').length;
  const failedCount = scheduledAlerts.filter((a) => a.status === 'FAILED').length;
  const pausedCount = scheduledAlerts.filter((a) => a.status === 'DISABLED').length;

  if (notificationsCount === 0 && scheduledAlerts.length === 0) {
    return isZh
      ? '所有出发提醒均已处理'
      : isFr
      ? 'Tous vos rappels de départ sont à jour'
      : 'All caught up on departure reminders';
  }

  if (unreadCount > 0) {
    if (scheduledActiveCount > 0) {
      return isZh
        ? `${unreadCount} 条未读 · ${scheduledActiveCount} 封已排期邮件提醒`
        : isFr
        ? `${unreadCount} non ${unreadCount === 1 ? 'lu' : 'lus'} · ${scheduledActiveCount} ${scheduledActiveCount === 1 ? 'alerte courriel planifiée' : 'alertes courriel planifiées'}`
        : `${unreadCount} unread · ${scheduledActiveCount} scheduled email ${scheduledActiveCount === 1 ? 'alert' : 'alerts'}`;
    }
    if (awaitingSignInCount > 0) {
      return isZh
        ? `${unreadCount} 条未读 · ${awaitingSignInCount} 条已排期提醒（需登录以发送邮件）`
        : isFr
        ? `${unreadCount} non ${unreadCount === 1 ? 'lu' : 'lus'} · ${awaitingSignInCount} ${awaitingSignInCount === 1 ? 'alerte planifiée' : 'alertes planifiées'} (connexion requise)`
        : `${unreadCount} unread · ${awaitingSignInCount} scheduled ${awaitingSignInCount === 1 ? 'alert' : 'alerts'} (sign in for email delivery)`;
    }
    return isZh
      ? `${unreadCount} 条未读即将出发提醒`
      : isFr
      ? `${unreadCount} ${unreadCount === 1 ? 'rappel de départ non lu' : 'rappels de départ non lus'}`
      : `${unreadCount} unread upcoming trip ${unreadCount === 1 ? 'reminder' : 'reminders'}`;
  }

  if (scheduledActiveCount > 0) {
    return isZh
      ? `${scheduledActiveCount} 封已排期邮件提醒`
      : isFr
      ? `${scheduledActiveCount} ${scheduledActiveCount === 1 ? 'alerte courriel planifiée' : 'alertes courriel planifiées'}`
      : `${scheduledActiveCount} scheduled email ${scheduledActiveCount === 1 ? 'alert' : 'alerts'}`;
  }

  if (awaitingSignInCount > 0) {
    return isZh
      ? `${awaitingSignInCount} 条已排期提醒——请登录以接收邮件通知`
      : isFr
      ? `${awaitingSignInCount} ${awaitingSignInCount === 1 ? 'alerte planifiée' : 'alertes planifiées'} — connectez-vous pour l’envoi par courriel`
      : `${awaitingSignInCount} scheduled ${awaitingSignInCount === 1 ? 'alert' : 'alerts'} — sign in for email delivery`;
  }

  if (failedCount > 0) {
    return isZh
      ? `${failedCount} 封提醒邮件发送失败`
      : isFr
      ? `${failedCount} ${failedCount === 1 ? 'envoi de courriel échoué' : 'envois de courriel échoués'}`
      : `${failedCount} email ${failedCount === 1 ? 'alert' : 'alerts'} failed to send`;
  }

  if (scheduledAlerts.length > 0) {
    if (pastWindowCount === scheduledAlerts.length) {
      return isZh
        ? `${pastWindowCount} 条已过提醒窗口的记录`
        : isFr
        ? `${pastWindowCount} ${pastWindowCount === 1 ? 'alerte à fenêtre passée' : 'alertes à fenêtre passée'}`
        : `${pastWindowCount} past-window ${pastWindowCount === 1 ? 'alert' : 'alerts'}`;
    }
    if (pausedCount === scheduledAlerts.length) {
      return isZh
        ? `${pausedCount} 条已暂停的邮件提醒`
        : isFr
        ? `${pausedCount} ${pausedCount === 1 ? 'alerte courriel en pause' : 'alertes courriel en pause'}`
        : `${pausedCount} paused email ${pausedCount === 1 ? 'alert' : 'alerts'}`;
    }
    return isZh
      ? `${scheduledAlerts.length} 条邮件提醒记录`
      : isFr
      ? `${scheduledAlerts.length} ${scheduledAlerts.length === 1 ? 'alerte courriel enregistrée' : 'alertes courriel enregistrées'}`
      : `${scheduledAlerts.length} email alert ${scheduledAlerts.length === 1 ? 'record' : 'records'}`;
  }

  return isZh
    ? `${notificationsCount} 条已读提醒`
    : isFr
    ? `${notificationsCount} ${notificationsCount === 1 ? 'rappel lu' : 'rappels lus'}`
    : `${notificationsCount} read ${notificationsCount === 1 ? 'reminder' : 'reminders'}`;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onSelectNotificationAction,
  onRefreshNotifications,
  trips = [],
  userEmail = '',
  sentMarks = {},
  failedMarks = {},
  onRefreshSchedule
}) => {
  const { isFr, isZh } = useLanguage();
  const pick = <T,>(en: T, fr: T, zh: T): T => (isZh ? zh : isFr ? fr : en);
  const [activeTab, setActiveTab] = useState<'alerts' | 'settings'>('alerts');
  const [prefs, setPrefs] = useState<NotificationPreferences>(getNotificationPreferences);

  if (!isOpen) return null;

  const getTriggerLabel = (trigger: InAppNotification['trigger']) => {
    if (isZh) {
      switch (trigger) {
        case '14_DAYS': return '提前 14 天提醒';
        case '7_DAYS': return '提前 7 天提醒';
        case '3_DAYS': return '提前 3 天提醒';
        case '24_HOURS': return '提前 24 小时提醒';
        case 'DEPARTURE_DAY': return '出发日提醒';
        default: return trigger.replace('_', ' ');
      }
    }
    if (!isFr) {
      switch (trigger) {
        case '14_DAYS': return '14-day alert';
        case '7_DAYS': return '7-day alert';
        case '3_DAYS': return '3-day alert';
        case '24_HOURS': return '24-hour alert';
        case 'DEPARTURE_DAY': return 'Departure-day alert';
        default: return trigger.replace('_', ' ');
      }
    }
    switch (trigger) {
      case '14_DAYS': return 'Rappel 14 j';
      case '7_DAYS': return 'Rappel 7 j';
      case '3_DAYS': return 'Rappel 3 j';
      case '24_HOURS': return 'Rappel 24 h';
      case 'DEPARTURE_DAY': return 'Rappel jour J';
      default: return trigger.replace('_', ' ');
    }
  };

  const formatTriggerWithDeparture = (
    trigger: InAppNotification['trigger'],
    daysRemaining?: number | null
  ) => {
    const base = getTriggerLabel(trigger);
    if (daysRemaining === null || daysRemaining === undefined || !Number.isFinite(daysRemaining)) {
      return base;
    }
    if (daysRemaining > 0) {
      return pick(`${base} · departs in ${daysRemaining}d`, `${base} · départ dans ${daysRemaining} j`, `${base} · ${daysRemaining} 天后出发`);
    }
    if (daysRemaining === 0) {
      return pick(`${base} · departs today`, `${base} · départ aujourd’hui`, `${base} · 今日出发`);
    }
    const pastDays = Math.abs(daysRemaining);
    return pick(`${base} · departed ${pastDays}d ago`, `${base} · parti il y a ${pastDays} j`, `${base} · ${pastDays} 天前已出发`);
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleTogglePref = (key: keyof NotificationPreferences) => {
    const updated = {
      ...prefs,
      [key]: !prefs[key]
    };
    setPrefs(updated);
    saveNotificationPreferences(updated);
    try {
      window.dispatchEvent(new CustomEvent('gateready:notif-prefs-changed', { detail: updated }));
    } catch {}
    onRefreshNotifications();
    onRefreshSchedule?.();
  };

  const hasEmail = Boolean(userEmail && userEmail.includes('@'));
  const nowMs = Date.now();
  const rawScheduledAlerts: ScheduledDepartureAlert[] = computeDepartureAlertSchedule(
    trips,
    prefs,
    sentMarks,
    hasEmail,
    failedMarks
  )
    .filter((row) => row.status !== 'PAST')
    .map((row) => ({
      ...row,
      status: resolveNotificationDisplayStatus(row, nowMs)
    }));

  const statusPriority: Record<ScheduledDepartureAlert['status'], number> = {
    SENT: 6,
    FAILED: 5,
    SCHEDULED: 4,
    NO_EMAIL: 3,
    MISSED: 2,
    DISABLED: 1,
    PAST: 0
  };
  const dedupedScheduleMap = new Map<string, ScheduledDepartureAlert>();
  for (const row of rawScheduledAlerts) {
    const key = `${normalizeTripIdentityForAlert(row.tripName, row.destination, row.departureIso)}::${row.trigger}`;
    const existing = dedupedScheduleMap.get(key);
    if (!existing || statusPriority[row.status] > statusPriority[existing.status]) {
      dedupedScheduleMap.set(key, {
        ...row,
        tripName: localizeDemoTripNameForDisplay(row.tripName, isFr, isZh)
      });
    }
  }
  const scheduledAlerts = Array.from(dedupedScheduleMap.values());

  const activeScheduledAlerts = scheduledAlerts.filter(
    (a) => a.status === 'SCHEDULED' || a.status === 'NO_EMAIL'
  );
  const historyScheduledAlerts = scheduledAlerts.filter(
    (a) => a.status !== 'SCHEDULED' && a.status !== 'NO_EMAIL'
  );
  const scheduledActiveCount = activeScheduledAlerts.filter((a) => a.status === 'SCHEDULED').length;
  const awaitingSignInCount = activeScheduledAlerts.filter((a) => a.status === 'NO_EMAIL').length;
  const hasAnyListItems = notifications.length > 0 || scheduledAlerts.length > 0;
  const headerSubtitle = getRemindersHeaderStatus({
    isFr,
    isZh,
    unreadCount,
    notificationsCount: notifications.length,
    scheduledAlerts
  });

  const formatAlertDateTime = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(isZh ? 'zh-CN' : isFr ? 'fr-CA' : 'en-CA', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 16);
    }
  };

  const localizeFailureReason = (reason?: string) => {
    if (!reason) {
      return pick(
        'Email delivery failed; will retry automatically.',
        'Échec de l’envoi du courriel ; nouvelle tentative prévue.',
        '邮件发送失败，系统将自动重试。'
      );
    }
    if (isZh) {
      const lower = reason.toLowerCase();
      if (lower.includes('missing resend_api_key') || lower.includes('not configured')) {
        return '服务器端未配置邮件发送服务（缺少 RESEND_API_KEY 密钥）。';
      }
      if (lower.includes('unauthorized') || lower.includes('api key')) {
        return '邮件服务商拒绝了服务器的 API 密钥。';
      }
      if (lower.includes('sender or recipient')) {
        return '邮件服务商拒绝了发件人或收件人地址。';
      }
      if (lower.includes('rate limit')) {
        return '已达到发送频率限制，将在下次检查时自动重试。';
      }
      if (lower.includes('temporary server error')) {
        return '邮件服务器临时故障，系统将自动重试。';
      }
      if (/[a-z]/i.test(reason) && !/[\u4e00-\u9fff]/.test(reason)) {
        return '邮件暂时发送失败，系统将自动重试。';
      }
      return reason;
    }
    if (!isFr) return reason;
    const lower = reason.toLowerCase();
    if (lower.includes('missing resend_api_key') || lower.includes('not configured')) {
      return 'L’envoi de courriels n’est pas configuré sur le serveur (clé RESEND_API_KEY manquante).';
    }
    if (lower.includes('unauthorized') || lower.includes('api key')) {
      return 'Le fournisseur de courriel a refusé la clé API du serveur.';
    }
    if (lower.includes('sender or recipient')) {
      return 'Le fournisseur a refusé l’adresse d’expéditeur ou de destinataire.';
    }
    if (lower.includes('rate limit')) {
      return 'Limite de débit atteinte ; nouvelle tentative automatique au prochain passage.';
    }
    if (lower.includes('temporary server error')) {
      return 'Erreur temporaire du serveur de messagerie ; nouvelle tentative automatique.';
    }
    if (/[a-z]/i.test(reason) && !/[àâçéèêëîïôùûüÿœæ]/i.test(reason)) {
      return 'Échec temporaire de l’envoi du courriel ; nouvelle tentative automatique.';
    }
    return reason;
  };

  const getScheduleStatusBadge = (status: ScheduledDepartureAlert['status']) => {
    switch (status) {
      case 'SENT':
        return {
          label: pick('Sent', 'Envoyé', '已发送'),
          cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
        };
      case 'FAILED':
        return {
          label: pick('Failed', 'Échoué', '发送失败'),
          cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
        };
      case 'SCHEDULED':
        return {
          label: pick('Scheduled', 'Planifié', '已排期'),
          cls: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
        };
      case 'MISSED':
        return {
          label: pick('Past window', 'Fenêtre passée', '已过提醒窗口'),
          cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
        };
      case 'DISABLED':
        return {
          label: pick('Paused', 'En pause', '已暂停'),
          cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
        };
      case 'NO_EMAIL':
        return {
          label: pick('Email needed', 'Courriel requis', '需要邮箱'),
          cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
        };
      default:
        return {
          label: pick('Past', 'Passé', '已过期'),
          cls: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
        };
    }
  };

  const handleMarkAllRead = () => {
    markAllNotificationsAsRead();
    onRefreshNotifications();
  };

  const handleAction = (n: LocalizedInAppNotification) => {
    const ids = n.duplicateIds && n.duplicateIds.length > 0 ? n.duplicateIds : [n.id];
    ids.forEach((id) => markNotificationAsRead(id));
    onRefreshNotifications();
    onClose();
    onSelectNotificationAction(n);
    trackEvent('reminder_notification_click', {
      trip_id: n.tripId,
      trigger: n.trigger
    });
  };

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = notifications.find((item) => item.id === id) as LocalizedInAppNotification | undefined;
    const ids = target?.duplicateIds && target.duplicateIds.length > 0 ? target.duplicateIds : [id];
    ids.forEach((rawId) => dismissNotification(rawId));
    onRefreshNotifications();
  };

  const scheduledSectionTitle = scheduledActiveCount > 0
    ? (isZh
        ? `${scheduledActiveCount} 封已排期邮件提醒`
        : isFr
        ? `${scheduledActiveCount} ${scheduledActiveCount === 1 ? 'alerte courriel planifiée' : 'alertes courriel planifiées'}`
        : `${scheduledActiveCount} Scheduled Email ${scheduledActiveCount === 1 ? 'Alert' : 'Alerts'}`)
    : (isZh
        ? `${awaitingSignInCount} 条邮件提醒（需先登录）`
        : isFr
        ? `${awaitingSignInCount} ${awaitingSignInCount === 1 ? 'alerte courriel' : 'alertes courriel'} (connexion requise)`
        : `${awaitingSignInCount} Email ${awaitingSignInCount === 1 ? 'Alert' : 'Alerts'} (Sign In Required)`);

  const historySectionTitle = isZh
    ? `已过提醒窗口及历史记录 (${historyScheduledAlerts.length})`
    : isFr
    ? `Fenêtre passée et historique (${historyScheduledAlerts.length})`
    : `Past Window & History (${historyScheduledAlerts.length})`;

  const renderScheduledAlertRow = (item: ScheduledDepartureAlert) => {
    const badge = getScheduleStatusBadge(item.status);
    const depDays = item.departureIso ? getDaysUntilDeparture(item.departureIso.slice(0, 10)) : null;
    return (
      <div
        key={item.markKey}
        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col gap-1.5 text-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-slate-800 dark:text-slate-100 truncate max-w-[170px]">
                {item.tripName}
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                {formatTriggerWithDeparture(item.trigger, depDays)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
              <Clock className="w-3 h-3 shrink-0" />
              <span>
                {item.status === 'SENT' && item.sentAt
                  ? pick(`Sent ${formatAlertDateTime(item.sentAt)}`, `Envoyé le ${formatAlertDateTime(item.sentAt)}`, `已于 ${formatAlertDateTime(item.sentAt)} 发送`)
                  : item.status === 'FAILED' && item.failedAt
                    ? pick(`Attempted ${formatAlertDateTime(item.failedAt)}`, `Tentative le ${formatAlertDateTime(item.failedAt)}`, `尝试发送于 ${formatAlertDateTime(item.failedAt)}`)
                    : item.status === 'MISSED'
                      ? pick(`Scheduled ${formatAlertDateTime(item.scheduledAtIso)} (past window)`, `Prévu le ${formatAlertDateTime(item.scheduledAtIso)} (fenêtre passée)`, `原定于 ${formatAlertDateTime(item.scheduledAtIso)}（已过提醒窗口）`)
                      : formatAlertDateTime(item.scheduledAtIso)}
              </span>
              <span>·</span>
              <span>{pick('Email', 'Courriel', '电子邮件')}</span>
            </p>
          </div>
          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${badge.cls}`}>
            {badge.label}
          </span>
        </div>
        {item.status === 'FAILED' && (
          <p className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 rounded-lg px-2 py-1 flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{localizeFailureReason(item.failureReason)}</span>
          </p>
        )}
      </div>
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 min-h-screen cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg my-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-200 dark:border-purple-800 overflow-hidden flex flex-col relative z-[100000] cursor-default animate-in zoom-in-95 duration-150 max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base text-white">
                {pick('Travel Departure Reminders', 'Rappels de départ', '出行前提醒')}
              </h3>
              <p className="text-[11px] text-purple-200/90">
                {headerSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={pick('Close', 'Fermer', '关闭')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="px-4 pt-3 pb-2 bg-purple-50/50 dark:bg-purple-950/20 border-b border-purple-100 dark:border-purple-900/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('alerts')}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'alerts'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-purple-100 dark:hover:bg-purple-900/40'
              }`}
            >
              <span>{pick('Reminders', 'Rappels', '提醒列表')}</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-purple-950 text-[10px] font-black">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-purple-100 dark:hover:bg-purple-900/40'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{pick('Preferences', 'Préférences', '提醒设置')}</span>
            </button>
          </div>

          {activeTab === 'alerts' && notifications.length > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
            >
              {pick('Mark all read', 'Tout marquer comme lu', '全部标为已读')}
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
          {activeTab === 'alerts' ? (
            <>
              {!hasAnyListItems && (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                      {pick('No active departure reminders', 'Aucun rappel de départ actif', '暂无待处理的出发提醒')}
                    </p>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      {pick(
                        'When you create an upcoming trip with departure dates, automated 14-day, 7-day, 3-day, and 24-hour reminders will appear here.',
                        'Lorsque vous créez un voyage à venir avec des dates de départ, des rappels automatiques à 14 jours, 7 jours, 3 jours et 24 heures s’affichent ici.',
                        '当您创建包含出发日期的即将出行行程时，系统会在提前 14 天、7 天、3 天及 24 小时自动生成并在此显示行前提醒。'
                      )}
                    </p>
                  </div>
                </div>
              )}

              {notifications.length > 0 && (
                (notifications as LocalizedInAppNotification[]).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleAction(n)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative space-y-2 ${
                      !n.isRead
                        ? 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800 shadow-xs ring-1 ring-purple-400/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-purple-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-200 dark:bg-purple-900 text-purple-900 dark:text-purple-200 shrink-0">
                          {formatTriggerWithDeparture(n.trigger, n.daysRemaining)}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                          {n.tripName}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDismiss(n.id, e)}
                        className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                        title={pick('Dismiss reminder', 'Supprimer le rappel', '关闭此提醒')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                        {n.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                        {n.message}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-[10px] text-slate-400">
                        {pick('Tap to open trip workspace', 'Toucher pour ouvrir l’espace voyage', '点击进入行程工作区')}
                      </span>
                      <span className="font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1">
                        <span>{n.actionLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))
              )}

              {/* Upcoming Scheduled Server Email Departure Alerts */}
              {activeScheduledAlerts.length > 0 && (
                <div className={notifications.length > 0 ? 'pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5' : 'space-y-2.5'}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        {scheduledSectionTitle}
                      </h4>
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                      {hasEmail
                        ? userEmail
                        : awaitingSignInCount > 0
                          ? pick('Sign in for email delivery', 'Connectez-vous pour les courriels', '登录即可发送至邮箱')
                          : pick('No email attached', 'Aucun courriel associé', '未绑定邮箱')}
                    </span>
                  </div>

                  {!hasEmail && awaitingSignInCount > 0 && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-xl px-3 py-2">
                      {isZh
                        ? `您有 ${awaitingSignInCount} 条即将触发的出发邮件提醒已就绪。使用您的电子邮箱登录后，系统将自动把提醒发送到您的收件箱。`
                        : isFr
                        ? `Vous avez ${awaitingSignInCount} ${awaitingSignInCount === 1 ? 'alerte courriel à venir prête' : 'alertes courriel à venir prêtes'}. Connectez-vous avec votre adresse courriel pour activer l’envoi automatique dans votre boîte de réception.`
                        : `You have ${awaitingSignInCount} upcoming departure ${awaitingSignInCount === 1 ? 'alert' : 'alerts'} ready. Sign in with your email address to receive them automatically in your inbox.`}
                    </p>
                  )}

                  <div className="space-y-1.5">
                    {activeScheduledAlerts.map(renderScheduledAlertRow)}
                  </div>
                </div>
              )}

              {/* Past-Window, Sent, Failed & Paused History */}
              {historyScheduledAlerts.length > 0 && (
                <div className={notifications.length > 0 || activeScheduledAlerts.length > 0 ? 'pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5' : 'space-y-2.5'}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {historySectionTitle}
                      </h4>
                    </div>
                    {activeScheduledAlerts.length === 0 && (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                        {hasEmail ? userEmail : pick('No email attached', 'Aucun courriel associé', '未绑定邮箱')}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {historyScheduledAlerts.map(renderScheduledAlertRow)}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Settings tab */
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {pick('Enable Departure Notifications', 'Activer les rappels de départ', '启用出行前提醒')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {pick(
                      'Receive timely preparation reminders leading up to your flight',
                      'Recevez des rappels de préparation avant votre départ',
                      '在出发前及时收到行李准备与行前核对邮件提醒'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTogglePref('enabled')}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    prefs.enabled ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      prefs.enabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="space-y-2">
                <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                  {pick('Notification Schedule', 'Calendrier des rappels', '提醒时间节点')}
                </p>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {pick('14 Days Before Departure', '14 jours avant le départ', '出发前 14 天')}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {pick(
                        'Review airline baggage allowance & start packing list',
                        'Vérifier la franchise de bagages et commencer la liste d’emballage',
                        '核对航司行李额度并开始创建打包清单'
                      )}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.fourteenDaysNotice}
                    onChange={() => handleTogglePref('fourteenDaysNotice')}
                    disabled={!prefs.enabled}
                    className="w-4 h-4 rounded text-purple-600 cursor-pointer"
                  />
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {pick('7 Days Before Departure', '7 jours avant le départ', '出发前 7 天')}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {pick(
                        'Check suitcase weights, dimensions & baggage rules',
                        'Vérifier le poids, les dimensions et les règles de bagages',
                        '核对行李箱预计重量、尺寸及航司限制'
                      )}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.sevenDaysNotice}
                    onChange={() => handleTogglePref('sevenDaysNotice')}
                    disabled={!prefs.enabled}
                    className="w-4 h-4 rounded text-purple-600 cursor-pointer"
                  />
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {pick('3 Days Before Departure', '3 jours avant le départ', '出发前 3 天')}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {pick(
                        'Finalize packing checklist & review packed weights',
                        'Finaliser la liste d’emballage et vérifier les pesées',
                        '完成打包清单核对并确认各件行李称重汇总'
                      )}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.threeDaysNotice}
                    onChange={() => handleTogglePref('threeDaysNotice')}
                    disabled={!prefs.enabled}
                    className="w-4 h-4 rounded text-purple-600 cursor-pointer"
                  />
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {pick('24 Hours Before Departure', '24 heures avant le départ', '出发前 24 小时')}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {pick(
                        'Final travel readiness check (liquids, passports, flight pass)',
                        'Vérification finale de préparation (liquides, passeports, carte d’embarquement)',
                        '最终出发准备核对（随身液体、护照证件、登机牌）'
                      )}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.twentyFourHoursNotice}
                    onChange={() => handleTogglePref('twentyFourHoursNotice')}
                    disabled={!prefs.enabled}
                    className="w-4 h-4 rounded text-purple-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <p className="text-[11px] text-slate-500">
            {pick(
              'Reminders auto-calculate based on departure times.',
              'Les rappels sont calculés automatiquement selon vos heures de départ.',
              '提醒时间将根据您设定的出发日期与时间自动计算。'
            )}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer"
          >
            {pick('Done', 'Terminé', '完成')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
