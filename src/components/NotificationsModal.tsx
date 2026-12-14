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
    .replace(/\blondres\b/g, 'london')
    .replace(/\s+/g, ' ')
    .trim();
  const datePart = (departureDate || '').slice(0, 10);
  return `${raw}::${datePart}`;
}

export function localizeDemoTripNameForDisplay(tripName: string, isFr: boolean): string {
  if (!tripName) return tripName;
  if (isFr) {
    return tripName.replace(/Toronto\s*\(YYZ\)\s*→\s*London\s*\(LHR\)/i, 'Toronto (YYZ) → Londres (LHR)');
  }
  return tripName.replace(/Toronto\s*\(YYZ\)\s*→\s*Londres\s*\(LHR\)/i, 'Toronto (YYZ) → London (LHR)');
}

function buildLocalizedNotificationCopy(
  trip: Trip,
  trigger: InAppNotification['trigger'],
  daysRemaining: number,
  isFr: boolean
): Pick<InAppNotification, 'title' | 'message' | 'actionLabel' | 'targetTab'> {
  const carrierWord = isFr
    ? (trip.travelType === 'PLANE' || !trip.travelType ? 'compagnie aérienne' : 'transporteur')
    : (trip.travelType === 'PLANE' || !trip.travelType ? 'airline' : 'carrier');
  const terminalWord = isFr
    ? (trip.travelType === 'PLANE' || !trip.travelType ? 'l’aéroport' : trip.travelType === 'TRAIN' ? 'la gare' : trip.travelType === 'CRUISE' ? 'le terminal de croisière' : trip.travelType === 'BUS' ? 'le terminus d’autobus' : 'la route')
    : (trip.travelType === 'PLANE' || !trip.travelType ? 'airport' : trip.travelType === 'TRAIN' ? 'train station' : trip.travelType === 'CRUISE' ? 'cruise terminal' : trip.travelType === 'BUS' ? 'bus terminal' : 'road');

  const safeDays = Math.max(0, daysRemaining);
  const dayLabel = isFr ? (safeDays === 1 ? 'jour' : 'jours') : (safeDays === 1 ? 'day' : 'days');
  const dayTitleLabel = isFr ? (safeDays === 1 ? 'jour' : 'jours') : (safeDays === 1 ? 'Day' : 'Days');
  const destLabel = localizeDemoTripNameForDisplay(trip.destinationCity || trip.name, isFr);

  if (trigger === '14_DAYS') {
    return {
      title: isFr
        ? `${safeDays} ${dayTitleLabel} avant le départ : ${destLabel}`
        : `${safeDays} ${dayTitleLabel} Until Departure: ${destLabel}`,
      message: isFr
        ? `Votre départ est dans ${safeDays} ${dayLabel}. C’est le bon moment pour vérifier la franchise de bagages de votre ${carrierWord} et commencer votre liste de vérification des bagages.`
        : `Your departure is ${safeDays} ${dayLabel} away. Now is a great time to review your ${carrierWord} baggage allowance and begin preparing your packing list.`,
      actionLabel: isFr ? 'Revoir mon voyage' : 'Review My Trip',
      targetTab: 'Overview'
    };
  }
  if (trigger === '7_DAYS') {
    return {
      title: isFr
        ? `${safeDays} ${dayTitleLabel} avant le départ : dernière semaine !`
        : `${safeDays} ${dayTitleLabel} Until Departure: One Week to Travel!`,
      message: isFr
        ? `Votre départ est dans ${safeDays} ${dayLabel}. Vérifiez le poids, les dimensions et les restrictions de votre ${carrierWord}.`
        : `Your departure is ${safeDays} ${dayLabel} away. Check your luggage weights, dimensions, and ${carrierWord} baggage restrictions.`,
      actionLabel: isFr ? 'Vérifier mes bagages' : 'Check My Luggage',
      targetTab: 'Luggage'
    };
  }
  if (trigger === '3_DAYS') {
    return {
      title: isFr
        ? `${safeDays} ${dayTitleLabel} avant le départ : finalisez vos valises !`
        : `${safeDays} ${dayTitleLabel} Until Departure: Finalize Packing!`,
      message: isFr
        ? `Votre départ approche (${safeDays} ${dayLabel}). Complétez votre liste de vérification des bagages et assurez-vous de respecter les limites de votre ${carrierWord}.`
        : `Your trip is only ${safeDays} ${dayLabel} away. Complete your packing checklist and make sure your luggage is within your ${carrierWord}'s limits.`,
      actionLabel: isFr ? 'Terminer mes valises' : 'Complete My Packing',
      targetTab: 'Checklist'
    };
  }

  const departurePassText = isFr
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
    title: isFr
      ? (safeDays === 0 ? 'C’est le jour du départ !' : '1 jour avant le départ : vérification finale')
      : (safeDays === 0 ? 'Today is Departure Day!' : '1 Day Until Departure: Final Check'),
    message: isFr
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
    actionLabel: isFr ? 'Vérifier mon indice de préparation' : 'Review My Travel Readiness',
    targetTab: 'Documents'
  };
}

export function localizeAndDedupeNotifications(
  rawNotifications: InAppNotification[],
  trips: Trip[],
  lang: AppLang
): LocalizedInAppNotification[] {
  const isFr = lang === 'fr-CA';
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
    const copy = buildLocalizedNotificationCopy(trip, raw.trigger, effectiveDays, isFr);
    const displayTripName = localizeDemoTripNameForDisplay(trip.name || raw.tripName, isFr);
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
  unreadCount: number;
  notificationsCount: number;
  scheduledAlerts: ScheduledDepartureAlert[];
}): string {
  const { isFr, unreadCount, notificationsCount, scheduledAlerts } = params;
  const scheduledActiveCount = scheduledAlerts.filter((a) => a.status === 'SCHEDULED').length;
  const awaitingSignInCount = scheduledAlerts.filter((a) => a.status === 'NO_EMAIL').length;
  const pastWindowCount = scheduledAlerts.filter((a) => a.status === 'MISSED').length;
  const failedCount = scheduledAlerts.filter((a) => a.status === 'FAILED').length;
  const pausedCount = scheduledAlerts.filter((a) => a.status === 'DISABLED').length;

  if (notificationsCount === 0 && scheduledAlerts.length === 0) {
    return isFr
      ? 'Tous vos rappels de départ sont à jour'
      : 'All caught up on departure reminders';
  }

  if (unreadCount > 0) {
    if (scheduledActiveCount > 0) {
      return isFr
        ? `${unreadCount} non ${unreadCount === 1 ? 'lu' : 'lus'} · ${scheduledActiveCount} ${scheduledActiveCount === 1 ? 'alerte courriel planifiée' : 'alertes courriel planifiées'}`
        : `${unreadCount} unread · ${scheduledActiveCount} scheduled email ${scheduledActiveCount === 1 ? 'alert' : 'alerts'}`;
    }
    if (awaitingSignInCount > 0) {
      return isFr
        ? `${unreadCount} non ${unreadCount === 1 ? 'lu' : 'lus'} · ${awaitingSignInCount} ${awaitingSignInCount === 1 ? 'alerte planifiée' : 'alertes planifiées'} (connexion requise)`
        : `${unreadCount} unread · ${awaitingSignInCount} scheduled ${awaitingSignInCount === 1 ? 'alert' : 'alerts'} (sign in for email delivery)`;
    }
    return isFr
      ? `${unreadCount} ${unreadCount === 1 ? 'rappel de départ non lu' : 'rappels de départ non lus'}`
      : `${unreadCount} unread upcoming trip ${unreadCount === 1 ? 'reminder' : 'reminders'}`;
  }

  if (scheduledActiveCount > 0) {
    return isFr
      ? `${scheduledActiveCount} ${scheduledActiveCount === 1 ? 'alerte courriel planifiée' : 'alertes courriel planifiées'}`
      : `${scheduledActiveCount} scheduled email ${scheduledActiveCount === 1 ? 'alert' : 'alerts'}`;
  }

  if (awaitingSignInCount > 0) {
    return isFr
      ? `${awaitingSignInCount} ${awaitingSignInCount === 1 ? 'alerte planifiée' : 'alertes planifiées'} — connectez-vous pour l’envoi par courriel`
      : `${awaitingSignInCount} scheduled ${awaitingSignInCount === 1 ? 'alert' : 'alerts'} — sign in for email delivery`;
  }

  if (failedCount > 0) {
    return isFr
      ? `${failedCount} ${failedCount === 1 ? 'envoi de courriel échoué' : 'envois de courriel échoués'}`
      : `${failedCount} email ${failedCount === 1 ? 'alert' : 'alerts'} failed to send`;
  }

  if (scheduledAlerts.length > 0) {
    if (pastWindowCount === scheduledAlerts.length) {
      return isFr
        ? `${pastWindowCount} ${pastWindowCount === 1 ? 'alerte à fenêtre passée' : 'alertes à fenêtre passée'}`
        : `${pastWindowCount} past-window ${pastWindowCount === 1 ? 'alert' : 'alerts'}`;
    }
    if (pausedCount === scheduledAlerts.length) {
      return isFr
        ? `${pausedCount} ${pausedCount === 1 ? 'alerte courriel en pause' : 'alertes courriel en pause'}`
        : `${pausedCount} paused email ${pausedCount === 1 ? 'alert' : 'alerts'}`;
    }
    return isFr
      ? `${scheduledAlerts.length} ${scheduledAlerts.length === 1 ? 'alerte courriel enregistrée' : 'alertes courriel enregistrées'}`
      : `${scheduledAlerts.length} email alert ${scheduledAlerts.length === 1 ? 'record' : 'records'}`;
  }

  return isFr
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
  const { isFr } = useLanguage();
  const [activeTab, setActiveTab] = useState<'alerts' | 'settings'>('alerts');
  const [prefs, setPrefs] = useState<NotificationPreferences>(getNotificationPreferences);

  if (!isOpen) return null;

  const getTriggerLabel = (trigger: InAppNotification['trigger']) => {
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
      return isFr ? `${base} · départ dans ${daysRemaining} j` : `${base} · departs in ${daysRemaining}d`;
    }
    if (daysRemaining === 0) {
      return isFr ? `${base} · départ aujourd’hui` : `${base} · departs today`;
    }
    const pastDays = Math.abs(daysRemaining);
    return isFr ? `${base} · parti il y a ${pastDays} j` : `${base} · departed ${pastDays}d ago`;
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
        tripName: localizeDemoTripNameForDisplay(row.tripName, isFr)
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
    unreadCount,
    notificationsCount: notifications.length,
    scheduledAlerts
  });

  const formatAlertDateTime = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(isFr ? 'fr-CA' : 'en-CA', {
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
      return isFr
        ? 'Échec de l’envoi du courriel ; nouvelle tentative prévue.'
        : 'Email delivery failed; will retry automatically.';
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
          label: isFr ? 'Envoyé' : 'Sent',
          cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
        };
      case 'FAILED':
        return {
          label: isFr ? 'Échoué' : 'Failed',
          cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
        };
      case 'SCHEDULED':
        return {
          label: isFr ? 'Planifié' : 'Scheduled',
          cls: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
        };
      case 'MISSED':
        return {
          label: isFr ? 'Fenêtre passée' : 'Past window',
          cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
        };
      case 'DISABLED':
        return {
          label: isFr ? 'En pause' : 'Paused',
          cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
        };
      case 'NO_EMAIL':
        return {
          label: isFr ? 'Courriel requis' : 'Email needed',
          cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
        };
      default:
        return {
          label: isFr ? 'Passé' : 'Past',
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
    ? (isFr
        ? `${scheduledActiveCount} ${scheduledActiveCount === 1 ? 'alerte courriel planifiée' : 'alertes courriel planifiées'}`
        : `${scheduledActiveCount} Scheduled Email ${scheduledActiveCount === 1 ? 'Alert' : 'Alerts'}`)
    : (isFr
        ? `${awaitingSignInCount} ${awaitingSignInCount === 1 ? 'alerte courriel' : 'alertes courriel'} (connexion requise)`
        : `${awaitingSignInCount} Email ${awaitingSignInCount === 1 ? 'Alert' : 'Alerts'} (Sign In Required)`);

  const historySectionTitle = isFr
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
                  ? (isFr ? `Envoyé le ${formatAlertDateTime(item.sentAt)}` : `Sent ${formatAlertDateTime(item.sentAt)}`)
                  : item.status === 'FAILED' && item.failedAt
                    ? (isFr ? `Tentative le ${formatAlertDateTime(item.failedAt)}` : `Attempted ${formatAlertDateTime(item.failedAt)}`)
                    : item.status === 'MISSED'
                      ? (isFr ? `Prévu le ${formatAlertDateTime(item.scheduledAtIso)} (fenêtre passée)` : `Scheduled ${formatAlertDateTime(item.scheduledAtIso)} (past window)`)
                      : formatAlertDateTime(item.scheduledAtIso)}
              </span>
              <span>·</span>
              <span>{isFr ? 'Courriel' : 'Email'}</span>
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
                {isFr ? 'Rappels de départ' : 'Travel Departure Reminders'}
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
            aria-label={isFr ? 'Fermer' : 'Close'}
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
              <span>{isFr ? 'Rappels' : 'Reminders'}</span>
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
              <span>{isFr ? 'Préférences' : 'Preferences'}</span>
            </button>
          </div>

          {activeTab === 'alerts' && notifications.length > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
            >
              {isFr ? 'Tout marquer comme lu' : 'Mark all read'}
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
                      {isFr ? 'Aucun rappel de départ actif' : 'No active departure reminders'}
                    </p>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      {isFr
                        ? 'Lorsque vous créez un voyage à venir avec des dates de départ, des rappels automatiques à 14 jours, 7 jours, 3 jours et 24 heures s’affichent ici.'
                        : 'When you create an upcoming trip with departure dates, automated 14-day, 7-day, 3-day, and 24-hour reminders will appear here.'}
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
                        title={isFr ? 'Supprimer le rappel' : 'Dismiss reminder'}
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
                        {isFr ? 'Toucher pour ouvrir l’espace voyage' : 'Tap to open trip workspace'}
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
                          ? (isFr ? 'Connectez-vous pour les courriels' : 'Sign in for email delivery')
                          : (isFr ? 'Aucun courriel associé' : 'No email attached')}
                    </span>
                  </div>

                  {!hasEmail && awaitingSignInCount > 0 && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-xl px-3 py-2">
                      {isFr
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
                        {hasEmail ? userEmail : (isFr ? 'Aucun courriel associé' : 'No email attached')}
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
                    {isFr ? 'Activer les rappels de départ' : 'Enable Departure Notifications'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isFr
                      ? 'Recevez des rappels de préparation avant votre départ'
                      : 'Receive timely preparation reminders leading up to your flight'}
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
                  {isFr ? 'Calendrier des rappels' : 'Notification Schedule'}
                </p>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {isFr ? '14 jours avant le départ' : '14 Days Before Departure'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {isFr
                        ? 'Vérifier la franchise de bagages et commencer la liste d’emballage'
                        : 'Review airline baggage allowance & start packing list'}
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
                      {isFr ? '7 jours avant le départ' : '7 Days Before Departure'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {isFr
                        ? 'Vérifier le poids, les dimensions et les règles de bagages'
                        : 'Check suitcase weights, dimensions & baggage rules'}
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
                      {isFr ? '3 jours avant le départ' : '3 Days Before Departure'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {isFr
                        ? 'Finaliser la liste d’emballage et vérifier les pesées'
                        : 'Finalize packing checklist & check suitcase scales'}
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
                      {isFr ? '24 heures avant le départ' : '24 Hours Before Departure'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {isFr
                        ? 'Vérification finale de préparation (liquides, passeports, carte d’embarquement)'
                        : 'Final travel readiness check (liquids, passports, flight pass)'}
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
            {isFr
              ? 'Les rappels sont calculés automatiquement selon vos heures de départ.'
              : 'Reminders auto-calculate based on departure times.'}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer"
          >
            {isFr ? 'Terminé' : 'Done'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
