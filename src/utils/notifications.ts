import { Trip, InAppNotification } from '../types/travel';
import { getDaysUntilDeparture } from './countdown';
import { AppLang, detectLangFromPath } from '../i18n/config';
import { auth } from '../lib/firebase';

const NOTIFICATIONS_STORAGE_KEY = 'gateready_in_app_notifications_v1';
const NOTIFICATION_PREFS_KEY = 'gateready_notification_prefs_v1';

export interface NotificationPreferences {
  enabled: boolean;
  fourteenDaysNotice: boolean;
  sevenDaysNotice: boolean;
  threeDaysNotice: boolean;
  twentyFourHoursNotice: boolean;
  soundEnabled: boolean;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  enabled: true,
  fourteenDaysNotice: true,
  sevenDaysNotice: true,
  threeDaysNotice: true,
  twentyFourHoursNotice: true,
  soundEnabled: true
};

export function getNotificationPreferences(): NotificationPreferences {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATION_PREFS;
  try {
    const raw = localStorage.getItem(NOTIFICATION_PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_NOTIFICATION_PREFS, ...JSON.parse(raw) };
    }
  } catch {}
  return DEFAULT_NOTIFICATION_PREFS;
}

export function saveNotificationPreferences(prefs: NotificationPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

export function getStoredNotifications(): InAppNotification[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveStoredNotifications(notifications: InAppNotification[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  } catch {}
}

/**
 * Computes automated departure milestone notifications for all active trips.
 * Generates notifications for:
 * - 14 days before departure
 * - 7 days before departure
 * - 3 days before departure
 * - 24 hours before departure
 */
export function generateTripNotifications(trips: Trip[], lang?: AppLang): InAppNotification[] {
  const effectiveLang: AppLang = lang ?? (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = effectiveLang === 'fr-CA';
  const isZh = effectiveLang === 'zh-Hans';
  const prefs = getNotificationPreferences();
  if (!prefs.enabled) return [];

  const activeTripIds = new Set(trips.filter((t) => !t.isArchived).map((t) => t.id));
  const existing = getStoredNotifications().filter((n) => activeTripIds.has(n.tripId));
  const existingMap = new Map(existing.map((n) => [`${n.tripId}_${n.trigger}`, n]));
  const result: InAppNotification[] = [...existing];

  trips.forEach((trip) => {
    if (trip.isArchived || !trip.departureDate) return;

    const daysRemaining = getDaysUntilDeparture(trip.departureDate, trip.departureTime);

    // Ignore past departed trips
    if (daysRemaining < 0) return;

    // Helper to add notification if not already added
    const addNotice = (
      trigger: InAppNotification['trigger'],
      title: string,
      message: string,
      actionLabel: string,
      targetTab: InAppNotification['targetTab']
    ) => {
      const key = `${trip.id}_${trigger}`;
      if (!existingMap.has(key)) {
        const item: InAppNotification = {
          id: `notif_${key}`,
          tripId: trip.id,
          tripName: trip.name,
          trigger,
          title,
          message,
          scheduledDate: new Date().toISOString(),
          isRead: false,
          actionLabel,
          targetTab,
          createdAt: new Date().toISOString()
        };
        result.unshift(item);
        existingMap.set(key, item);
      }
    };

    const carrierWord = isFr
      ? (trip.travelType === 'PLANE' || !trip.travelType ? 'compagnie aérienne' : 'transporteur')
      : isZh
        ? (trip.travelType === 'PLANE' || !trip.travelType ? '航空公司' : '承运商')
        : (trip.travelType === 'PLANE' || !trip.travelType ? 'airline' : 'carrier');
    const terminalWord = isFr
      ? (trip.travelType === 'PLANE' || !trip.travelType ? 'l’aéroport' : trip.travelType === 'TRAIN' ? 'la gare' : trip.travelType === 'CRUISE' ? 'le terminal de croisière' : trip.travelType === 'BUS' ? 'le terminus d’autobus' : 'la route')
      : isZh
        ? (trip.travelType === 'PLANE' || !trip.travelType ? '机场' : trip.travelType === 'TRAIN' ? '火车站' : trip.travelType === 'CRUISE' ? '邮轮码头' : trip.travelType === 'BUS' ? '长途汽车站' : '上路自驾')
        : (trip.travelType === 'PLANE' || !trip.travelType ? 'airport' : trip.travelType === 'TRAIN' ? 'train station' : trip.travelType === 'CRUISE' ? 'cruise terminal' : trip.travelType === 'BUS' ? 'bus terminal' : 'road');

    const dayLabel = isFr ? (daysRemaining === 1 ? 'jour' : 'jours') : (daysRemaining === 1 ? 'day' : 'days');
    const dayTitleLabel = isFr ? (daysRemaining === 1 ? 'jour' : 'jours') : (daysRemaining === 1 ? 'Day' : 'Days');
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
      : isZh
        ? (!trip.travelType || trip.travelType === 'PLANE'
            ? '请将登机牌、带照身份证件与随身必带物品放在顺手位置。'
            : trip.travelType === 'CRUISE'
              ? '请将邮轮登船文件、有效护照与必带物品放在顺手位置。'
              : trip.travelType === 'TRAIN'
                ? '请将火车票、带照身份证件与随身必带物品放在顺手位置。'
                : trip.travelType === 'BUS'
                  ? '请将巴士车票、带照身份证件与随身必带物品放在顺手位置。'
                  : '请将驾驶证、车辆行驶证与车载必带物品准备妥当。')
        : (!trip.travelType || trip.travelType === 'PLANE'
            ? 'Have your boarding pass, photo ID, and essentials ready.'
            : trip.travelType === 'CRUISE'
              ? 'Have your cruise embarkation docs, passport, and essentials ready.'
              : trip.travelType === 'TRAIN'
                ? 'Have your rail ticket, photo ID, and essentials ready.'
                : trip.travelType === 'BUS'
                  ? 'Have your bus ticket, photo ID, and essentials ready.'
                  : 'Have your driver’s license, registration, and road essentials ready.');

    // 14 Days Check (triggers when strictly 8 to 14 days out)
    if (prefs.fourteenDaysNotice && daysRemaining <= 14 && daysRemaining >= 8) {
      addNotice(
        '14_DAYS',
        isFr
          ? `${daysRemaining} ${dayTitleLabel} avant le départ : ${trip.destinationCity || trip.name}`
          : isZh
            ? `距离出发还有 ${daysRemaining} 天：${trip.destinationCity || trip.name}`
            : `${daysRemaining} ${dayTitleLabel} Until Departure: ${trip.destinationCity || trip.name}`,
        isFr
          ? `Votre départ est dans ${daysRemaining} ${dayLabel}. C’est le bon moment pour vérifier la franchise de bagages de votre ${carrierWord} et commencer votre liste de vérification des bagages.`
          : isZh
            ? `距离出发还有 ${daysRemaining} 天。现在正是核对您的${carrierWord}行李额度并开始整理行李打包清单的好时机。`
            : `Your departure is ${daysRemaining} ${dayLabel} away. Now is a great time to review your ${carrierWord} baggage allowance and begin preparing your packing list.`,
        isFr ? 'Revoir mon voyage' : isZh ? '查看我的行程' : 'Review My Trip',
        'Overview'
      );
    }

    // 7 Days Check (triggers when strictly 4 to 7 days out)
    if (prefs.sevenDaysNotice && daysRemaining <= 7 && daysRemaining >= 4) {
      addNotice(
        '7_DAYS',
        isFr
          ? `${daysRemaining} ${dayTitleLabel} avant le départ : dernière semaine !`
          : isZh
            ? `距离出发还有 ${daysRemaining} 天：进入最后一周！`
            : `${daysRemaining} ${dayTitleLabel} Until Departure: One Week to Travel!`,
        isFr
          ? `Votre départ est dans ${daysRemaining} ${dayLabel}. Vérifiez le poids, les dimensions et les restrictions de votre ${carrierWord}.`
          : isZh
            ? `距离出发还有 ${daysRemaining} 天。请复核箱包重量、尺寸及${carrierWord}的相关行李限制。`
            : `Your departure is ${daysRemaining} ${dayLabel} away. Check your luggage weights, dimensions, and ${carrierWord} baggage restrictions.`,
        isFr ? 'Vérifier mes bagages' : isZh ? '检查我的行李' : 'Check My Luggage',
        'Luggage'
      );
    }

    // 3 Days Check (triggers when strictly 2 to 3 days out)
    if (prefs.threeDaysNotice && daysRemaining <= 3 && daysRemaining >= 2) {
      addNotice(
        '3_DAYS',
        isFr
          ? `${daysRemaining} ${dayTitleLabel} avant le départ : finalisez vos valises !`
          : isZh
            ? `距离出发还有 ${daysRemaining} 天：完成最后打包！`
            : `${daysRemaining} ${dayTitleLabel} Until Departure: Finalize Packing!`,
        isFr
          ? `Votre départ approche (${daysRemaining} ${dayLabel}). Complétez votre liste de vérification des bagages et assurez-vous de respecter les limites de votre ${carrierWord}.`
          : isZh
            ? `您的行程仅剩 ${daysRemaining} 天。请完成行李打包清单核对，并确保各件行李均符合${carrierWord}规定。`
            : `Your trip is only ${daysRemaining} ${dayLabel} away. Complete your packing checklist and make sure your luggage is within your ${carrierWord}'s limits.`,
        isFr ? 'Terminer mes valises' : isZh ? '完成打包核对' : 'Complete My Packing',
        'Checklist'
      );
    }

    // 24 Hours / 1 Day Check (triggers when 0 or 1 day out)
    if (prefs.twentyFourHoursNotice && daysRemaining <= 1 && daysRemaining >= 0) {
      addNotice(
        '24_HOURS',
        isFr
          ? (daysRemaining === 0 ? 'C’est le jour du départ !' : '1 jour avant le départ : vérification finale')
          : isZh
            ? (daysRemaining === 0 ? '今天就是出发日！' : '距离出发还有 1 天：行前最终确认')
            : (daysRemaining === 0 ? 'Today is Departure Day!' : '1 Day Until Departure: Final Check'),
        isFr
          ? (daysRemaining === 0
              ? `Bon voyage vers ${trip.destinationCity || trip.name} ! ${departurePassText}`
              : trip.travelType === 'CAR'
                ? 'Votre escapade routière commence demain ! Passez en revue votre liste, l’espace coffre et vos documents avant de partir.'
                : `Votre voyage est demain ! Vérifiez votre liste de vérification des bagages, vos restrictions et vos documents avant de vous rendre à ${terminalWord}.`)
          : isZh
            ? (daysRemaining === 0
                ? `祝您前往 ${trip.destinationCity || trip.name} 旅途平安！${departurePassText}`
                : trip.travelType === 'CAR'
                  ? '您的自驾之旅明天就要出发！出发前请最后核对打包清单、后备箱装载空间与随车证件。'
                  : `您的行程就在明天！前往${terminalWord}之前，请最后核对一次行李打包清单、限制规定及旅行证件。`)
            : (daysRemaining === 0
                ? `Safe travels to ${trip.destinationCity || trip.name}! ${departurePassText}`
                : trip.travelType === 'CAR'
                  ? `Your road trip starts tomorrow! Review your packing checklist, cargo space, and travel documents before heading out.`
                  : `Your trip is tomorrow! Review your packing checklist, luggage restrictions, and travel documents before heading to the ${terminalWord}.`),
        isFr ? 'Vérifier mon indice de préparation' : isZh ? '查看出发准备度' : 'Review My Travel Readiness',
        'Documents'
      );
    }
  });

  saveStoredNotifications(result);
  return result;
}

export function markNotificationAsRead(id: string): void {
  const current = getStoredNotifications();
  const updated = current.map((n) => (n.id === id ? { ...n, isRead: true } : n));
  saveStoredNotifications(updated);
}

export function markAllNotificationsAsRead(): void {
  const current = getStoredNotifications();
  const updated = current.map((n) => ({ ...n, isRead: true }));
  saveStoredNotifications(updated);
}

export function dismissNotification(id: string): void {
  const current = getStoredNotifications();
  const filtered = current.filter((n) => n.id !== id);
  saveStoredNotifications(filtered);
}

export type DepartureTrigger = '14_DAYS' | '7_DAYS' | '3_DAYS' | '24_HOURS';

export interface SentDepartureMarkInfo {
  sentAt: string;
  provider?: string;
  previewUrl?: string;
}

export interface FailedDepartureMarkInfo {
  failedAt: string;
  reason: string;
  provider?: string;
  statusCode?: number;
}

export type ScheduledDepartureAlertStatus =
  | 'SENT'
  | 'FAILED'
  | 'SCHEDULED'
  | 'MISSED'
  | 'DISABLED'
  | 'NO_EMAIL'
  | 'PAST';

export interface ScheduledDepartureAlert {
  markKey: string;
  tripId: string;
  tripName: string;
  destination: string;
  departureIso: string;
  trigger: DepartureTrigger;
  scheduledAtIso: string;
  channel: 'EMAIL';
  status: ScheduledDepartureAlertStatus;
  sentAt?: string;
  failedAt?: string;
  failureReason?: string;
}

const MILESTONE_SCHEDULE_OFFSETS: Array<{
  trigger: DepartureTrigger;
  offsetMs: number;
  prefKey: keyof NotificationPreferences;
}> = [
  { trigger: '14_DAYS', offsetMs: 14 * 24 * 60 * 60 * 1000, prefKey: 'fourteenDaysNotice' },
  { trigger: '7_DAYS', offsetMs: 7 * 24 * 60 * 60 * 1000, prefKey: 'sevenDaysNotice' },
  { trigger: '3_DAYS', offsetMs: 3 * 24 * 60 * 60 * 1000, prefKey: 'threeDaysNotice' },
  { trigger: '24_HOURS', offsetMs: 24 * 60 * 60 * 1000, prefKey: 'twentyFourHoursNotice' }
];

function parseTripDepartureMs(departureDate?: string, departureTime?: string): number | null {
  if (!departureDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(departureDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  let hours = 9;
  let minutes = 0;
  if (departureTime && /^\d{1,2}:\d{2}$/.test(departureTime.trim())) {
    const [hStr, mStr] = departureTime.trim().split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      hours = h;
      minutes = m;
    }
  }
  const dt = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return Number.isNaN(dt.getTime()) ? null : dt.getTime();
}

const CLIENT_TARGET_DAYS_BY_TRIGGER: Record<DepartureTrigger, number> = {
  '14_DAYS': 14,
  '7_DAYS': 7,
  '3_DAYS': 3,
  '24_HOURS': 1
};

function getClientCalendarDaysUntilDeparture(departureDate?: string, nowMs = Date.now()): number | null {
  if (!departureDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(departureDate.trim());
  if (!match) return null;
  const depUtc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = new Date(nowMs);
  const localTodayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((depUtc - localTodayUtc) / (24 * 60 * 60 * 1000));
}

export function computeDepartureAlertSchedule(
  trips: Trip[],
  prefs: NotificationPreferences,
  sentMarks: Record<string, SentDepartureMarkInfo>,
  hasEmail: boolean,
  failedMarks: Record<string, FailedDepartureMarkInfo> = {}
): ScheduledDepartureAlert[] {
  const nowMs = Date.now();
  const rows: ScheduledDepartureAlert[] = [];

  for (const trip of trips) {
    if (!trip || trip.isArchived || trip.isDemo || trip.id.startsWith('demo-') || !trip.departureDate) continue;
    const departureMs = parseTripDepartureMs(trip.departureDate, trip.departureTime);
    if (departureMs === null) continue;
    const calendarDays = getClientCalendarDaysUntilDeparture(trip.departureDate, nowMs);

    for (const milestone of MILESTONE_SCHEDULE_OFFSETS) {
      const scheduledMs = departureMs - milestone.offsetMs;
      const markKey = `${trip.id}::${trip.departureDate}::${milestone.trigger}`;
      const sentInfo = sentMarks[markKey];
      const failedInfo = failedMarks[markKey];
      const toggleOn = Boolean(prefs.enabled && prefs[milestone.prefKey]);
      const targetDays = CLIENT_TARGET_DAYS_BY_TRIGGER[milestone.trigger];

      let status: ScheduledDepartureAlertStatus;
      if (sentInfo) {
        status = 'SENT';
      } else if (!hasEmail) {
        status = 'NO_EMAIL';
      } else if (!toggleOn) {
        status = 'DISABLED';
      } else if (failedInfo) {
        status = 'FAILED';
      } else if (departureMs <= nowMs) {
        status = 'PAST';
      } else if (calendarDays !== null ? calendarDays < targetDays : scheduledMs <= nowMs) {
        status = 'MISSED';
      } else {
        status = 'SCHEDULED';
      }

      rows.push({
        markKey,
        tripId: trip.id,
        tripName: trip.name,
        destination: trip.destinationCity || trip.name,
        departureIso: new Date(departureMs).toISOString(),
        trigger: milestone.trigger,
        scheduledAtIso: new Date(scheduledMs).toISOString(),
        channel: 'EMAIL',
        status,
        sentAt: sentInfo?.sentAt,
        failedAt: !sentInfo ? failedInfo?.failedAt : undefined,
        failureReason: !sentInfo ? failedInfo?.reason : undefined
      });
    }
  }

  return rows.sort((a, b) => new Date(a.scheduledAtIso).getTime() - new Date(b.scheduledAtIso).getTime());
}

export interface DepartureAlertsSyncResponse {
  ok: boolean;
  subscriberKey: string;
  email: string;
  sentMarks: Record<string, SentDepartureMarkInfo>;
  failedMarks: Record<string, FailedDepartureMarkInfo>;
  updatedAt?: string | null;
  lastCheckAt?: string;
  nextCheckAt?: string;
}

async function getOptionalAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const token = await auth.currentUser?.getIdToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {}
  return headers;
}

export async function syncDepartureAlertsToServer(params: {
  subscriberKey: string;
  email: string;
  lang: AppLang;
  prefs: NotificationPreferences;
  trips: Trip[];
}): Promise<DepartureAlertsSyncResponse | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  try {
    const compactTrips = params.trips
      .filter((t) => !t.isArchived && !t.isDemo && !t.id.startsWith('demo-') && Boolean(t.departureDate))
      .slice(0, 50)
      .map((t) => ({
        id: t.id,
        name: t.name,
        destinationCity: t.destinationCity,
        companyName: t.companyName,
        travelType: t.travelType,
        departureDate: t.departureDate,
        departureTime: t.departureTime,
        isArchived: Boolean(t.isArchived),
        isDemo: Boolean(t.isDemo)
      }));

    const headers = await getOptionalAuthHeaders();
    const resp = await fetch('/api/departure-alerts/sync', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        subscriberKey: params.subscriberKey || 'guest',
        email: params.email || '',
        lang: params.lang,
        tzOffsetMinutes: new Date().getTimezoneOffset(),
        prefs: {
          enabled: params.prefs.enabled,
          fourteenDaysNotice: params.prefs.fourteenDaysNotice,
          sevenDaysNotice: params.prefs.sevenDaysNotice,
          threeDaysNotice: params.prefs.threeDaysNotice,
          twentyFourHoursNotice: params.prefs.twentyFourHoursNotice
        },
        trips: compactTrips
      })
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return {
      ok: Boolean(data?.ok),
      subscriberKey: String(data?.subscriberKey || params.subscriberKey),
      email: String(data?.email || ''),
      sentMarks: (data?.sentMarks && typeof data.sentMarks === 'object') ? data.sentMarks : {},
      failedMarks: (data?.failedMarks && typeof data.failedMarks === 'object') ? data.failedMarks : {},
      updatedAt: data?.updatedAt || null,
      lastCheckAt: data?.lastCheckAt,
      nextCheckAt: data?.nextCheckAt
    };
  } catch {
    return null;
  }
}

export async function fetchDepartureAlertsStatus(
  subscriberKey: string
): Promise<DepartureAlertsSyncResponse | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  try {
    const headers = await getOptionalAuthHeaders();
    const resp = await fetch(
      `/api/departure-alerts/status?subscriberKey=${encodeURIComponent(subscriberKey || 'guest')}`,
      { headers }
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    return {
      ok: Boolean(data?.ok),
      subscriberKey: String(data?.subscriberKey || subscriberKey),
      email: String(data?.email || ''),
      sentMarks: (data?.sentMarks && typeof data.sentMarks === 'object') ? data.sentMarks : {},
      failedMarks: (data?.failedMarks && typeof data.failedMarks === 'object') ? data.failedMarks : {},
      updatedAt: data?.updatedAt || null,
      lastCheckAt: data?.lastCheckAt,
      nextCheckAt: data?.nextCheckAt
    };
  } catch {
    return null;
  }
}

