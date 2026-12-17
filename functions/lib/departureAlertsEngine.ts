// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
export type DepartureTrigger = '14_DAYS' | '7_DAYS' | '3_DAYS' | '24_HOURS';
export type AlertLang = 'en-CA' | 'fr-CA' | 'zh-Hans';

export interface ServerNotificationPrefs {
  enabled: boolean;
  fourteenDaysNotice: boolean;
  sevenDaysNotice: boolean;
  threeDaysNotice: boolean;
  twentyFourHoursNotice: boolean;
}

export interface ServerAlertTripInput {
  id: string;
  name: string;
  destinationCity?: string;
  companyName?: string;
  travelType?: string;
  departureDate: string;
  departureTime?: string;
  isArchived?: boolean;
  isDemo?: boolean;
}

export interface SentMarkRecord {
  sentAt: string;
  provider: string;
  id?: string;
  previewUrl?: string;
}

export interface FailedMarkRecord {
  failedAt: string;
  reason: string;
  provider?: string;
  statusCode?: number;
}

export interface DepartureMarkState {
  markKey: string;
  tripId: string;
  tripName: string;
  destination: string;
  trigger: DepartureTrigger;
  departureAt: string;
  scheduledAt: string;
  status: 'SENT' | 'FAILED' | 'SCHEDULED' | 'MISSED' | 'DISABLED' | 'NO_EMAIL' | 'PAST';
  sentAt?: string;
  failedAt?: string;
  failureReason?: string;
}

export interface SubscriberAlertRecord {
  subscriberKey: string;
  email: string;
  lang: AlertLang;
  tzOffsetMinutes: number;
  prefs: ServerNotificationPrefs;
  trips: ServerAlertTripInput[];
  marks: DepartureMarkState[];
  sentMarks: Record<string, SentMarkRecord>;
  failedMarks?: Record<string, FailedMarkRecord>;
  updatedAt: string;
}

export interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete?(key: string): Promise<void>;
}

export interface DepartureAlertsEnv {
  RESEND_API_KEY?: string;
  SENDGRID_API_KEY?: string;
  SENDER_EMAIL?: string;
  SENDGRID_FROM_EMAIL?: string;
  DEPARTURE_ALERTS_KV?: KVNamespaceLike;
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
  FIREBASE_PROJECT_ID?: string;
  DEPARTURE_ALERTS_CRON_SECRET?: string;
}

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, X-Cron-Secret',
  'Content-Type': 'application/json'
};

export const DEFAULT_SENDER = 'GateReady <alerts@gateready.ca>';
const DEFAULT_FIREBASE_PROJECT = 'gate-ready-prod';
const KV_INDEX_KEY = 'departure_alerts:subscriber_index_v1';

const MILESTONE_OFFSETS_MS: Array<{
  trigger: DepartureTrigger;
  offsetMs: number;
  prefKey: keyof ServerNotificationPrefs;
}> = [
  { trigger: '14_DAYS', offsetMs: 14 * 24 * 60 * 60 * 1000, prefKey: 'fourteenDaysNotice' },
  { trigger: '7_DAYS', offsetMs: 7 * 24 * 60 * 60 * 1000, prefKey: 'sevenDaysNotice' },
  { trigger: '3_DAYS', offsetMs: 3 * 24 * 60 * 60 * 1000, prefKey: 'threeDaysNotice' },
  { trigger: '24_HOURS', offsetMs: 24 * 60 * 60 * 1000, prefKey: 'twentyFourHoursNotice' }
];

function escapeHtml(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseDepartureTimestampMs(
  departureDate?: string,
  departureTime?: string,
  tzOffsetMinutes = 0
): number | null {
  if (!departureDate || typeof departureDate !== 'string') return null;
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
  const safeOffset = Number.isFinite(tzOffsetMinutes) ? Math.max(-840, Math.min(840, tzOffsetMinutes)) : 0;
  const utcMs = Date.UTC(year, month - 1, day, hours, minutes, 0, 0) + safeOffset * 60 * 1000;
  return Number.isNaN(utcMs) ? null : utcMs;
}

const TARGET_CALENDAR_DAYS_BY_TRIGGER: Record<DepartureTrigger, number> = {
  '14_DAYS': 14,
  '7_DAYS': 7,
  '3_DAYS': 3,
  '24_HOURS': 1
};

export function isDemoAlertTrip(trip?: { id?: string; isDemo?: boolean } | null): boolean {
  if (!trip) return false;
  if (trip.isDemo) return true;
  return typeof trip.id === 'string' && trip.id.startsWith('demo-');
}

export function getCalendarDaysUntilDeparture(
  departureDate?: string,
  tzOffsetMinutes = 0,
  nowMs = Date.now()
): number | null {
  if (!departureDate || typeof departureDate !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(departureDate.trim());
  if (!match) return null;
  const depUtcMidnight = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(depUtcMidnight)) return null;
  const safeOffset = Number.isFinite(tzOffsetMinutes)
    ? Math.max(-840, Math.min(840, Math.round(tzOffsetMinutes)))
    : 0;
  const localNow = new Date(nowMs - safeOffset * 60 * 1000);
  const localTodayUtcMidnight = Date.UTC(
    localNow.getUTCFullYear(),
    localNow.getUTCMonth(),
    localNow.getUTCDate()
  );
  return Math.round((depUtcMidnight - localTodayUtcMidnight) / (24 * 60 * 60 * 1000));
}

export function isDepartureMarkDueInActiveWindow(params: {
  departureDate: string;
  departureTime?: string;
  trigger: DepartureTrigger;
  tzOffsetMinutes?: number;
  nowMs?: number;
}): boolean {
  const nowMs = params.nowMs ?? Date.now();
  const tzOffset = params.tzOffsetMinutes ?? 0;
  const departureMs = parseDepartureTimestampMs(
    params.departureDate,
    params.departureTime,
    tzOffset
  );
  if (departureMs === null || nowMs >= departureMs) return false;
  const calendarDays = getCalendarDaysUntilDeparture(params.departureDate, tzOffset, nowMs);
  if (calendarDays === null) return false;
  return calendarDays === TARGET_CALENDAR_DAYS_BY_TRIGGER[params.trigger];
}

const MILESTONE_PREF_MAP: Record<DepartureTrigger, keyof ServerNotificationPrefs> = {
  '14_DAYS': 'fourteenDaysNotice',
  '7_DAYS': 'sevenDaysNotice',
  '3_DAYS': 'threeDaysNotice',
  '24_HOURS': 'twentyFourHoursNotice'
};

export function toPlainLanguageFailureReason(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err || 'Unknown delivery error');
  const lower = msg.toLowerCase();
  if (lower.includes('missing resend_api_key') || lower.includes('not configured')) {
    return 'Email delivery is not configured on the server (missing RESEND_API_KEY).';
  }
  if (lower.includes('(401)') || lower.includes('(403)') || lower.includes('unauthorized') || lower.includes('forbidden')) {
    return 'Email provider rejected the server API key (unauthorized).';
  }
  if (lower.includes('(422)') || lower.includes('validation')) {
    return 'Email provider rejected the sender or recipient address format.';
  }
  if (lower.includes('(429)') || lower.includes('rate limit')) {
    return 'Email provider rate limit reached; delivery will retry automatically.';
  }
  if (/\(5\d\d\)/.test(lower)) {
    return 'Email provider experienced a temporary server error; delivery will retry automatically.';
  }
  return msg.slice(0, 180);
}

export function computeMarksForSubscriber(
  record: SubscriberAlertRecord,
  nowMs = Date.now()
): DepartureMarkState[] {
  const hasEmail = Boolean(record.email && record.email.includes('@'));
  const sentMarks = record.sentMarks || {};
  const failedMarks = record.failedMarks || {};
  const marks: DepartureMarkState[] = [];

  for (const trip of record.trips) {
    if (!trip || trip.isArchived || isDemoAlertTrip(trip) || !trip.departureDate) continue;
    const departureMs = parseDepartureTimestampMs(
      trip.departureDate,
      trip.departureTime,
      record.tzOffsetMinutes
    );
    if (departureMs === null) continue;
    const calendarDays = getCalendarDaysUntilDeparture(
      trip.departureDate,
      record.tzOffsetMinutes,
      nowMs
    );

    for (const milestone of MILESTONE_OFFSETS_MS) {
      const scheduledMs = departureMs - milestone.offsetMs;
      const markKey = `${trip.id}::${trip.departureDate}::${milestone.trigger}`;
      const sentInfo = sentMarks[markKey];
      const failedInfo = failedMarks[markKey];
      const toggleOn = Boolean(record.prefs.enabled && record.prefs[milestone.prefKey]);
      const targetDays = TARGET_CALENDAR_DAYS_BY_TRIGGER[milestone.trigger];

      let status: DepartureMarkState['status'];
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

      marks.push({
        markKey,
        tripId: trip.id,
        tripName: trip.name,
        destination: trip.destinationCity || trip.name,
        trigger: milestone.trigger,
        departureAt: new Date(departureMs).toISOString(),
        scheduledAt: new Date(scheduledMs).toISOString(),
        status,
        sentAt: sentInfo?.sentAt,
        failedAt: !sentInfo ? failedInfo?.failedAt : undefined,
        failureReason: !sentInfo ? failedInfo?.reason : undefined
      });
    }
  }

  return marks.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
}

export function buildDepartureAlertEmailContent(params: {
  lang: AlertLang;
  trip: ServerAlertTripInput;
  trigger: DepartureTrigger;
}): { subject: string; html: string; text: string } {
  const isFr = params.lang === 'fr-CA';
  const isZh = params.lang === 'zh-Hans';
  const tripName = params.trip.name || (isFr ? 'Votre voyage' : isZh ? '您的行程' : 'Your Trip');
  const destination = params.trip.destinationCity || tripName;
  const carrier = params.trip.companyName || (isFr ? 'votre transporteur' : isZh ? '您的承运航司' : 'your carrier');
  const depDate = params.trip.departureDate;
  const depTime = params.trip.departureTime || '09:00';
  const appLink = `https://gateready.ca${isFr ? '/fr/dashboard' : isZh ? '/zh/dashboard' : '/dashboard'}`;

  const copyMap: Record<
    DepartureTrigger,
    {
      en: { tag: string; title: string; lead: string; bullets: string[] };
      fr: { tag: string; title: string; lead: string; bullets: string[] };
      zh: { tag: string; title: string; lead: string; bullets: string[] };
    }
  > = {
    '14_DAYS': {
      en: {
        tag: '14 Days Before Departure',
        title: `2 weeks until ${destination}`,
        lead: `Your trip "${tripName}" departs on ${depDate} at ${depTime}. Now is the best time to confirm baggage limits with ${carrier} and start your checklist.`,
        bullets: [
          `Verify carry-on and checked bag allowances for ${carrier}.`,
          'Check passport validity and destination entry requirements.',
          'Begin building your bag manifests inside GateReady.'
        ]
      },
      fr: {
        tag: '14 jours avant le départ',
        title: `2 semaines avant ${destination}`,
        lead: `Votre voyage « ${tripName} » part le ${depDate} à ${depTime}. C’est le moment idéal pour confirmer les limites de bagages avec ${carrier} et amorcer votre liste.`,
        bullets: [
          `Vérifiez les franchises cabine et soute auprès de ${carrier}.`,
          'Validez la durée de votre passeport et les exigences d’entrée.',
          'Commencez à répartir vos articles par bagage dans GateReady.'
        ]
      },
      zh: {
        tag: '出发前 14 天提醒',
        title: `距离前往 ${destination} 还有 2 周`,
        lead: `您的行程“${tripName}”将于 ${depDate} ${depTime} 出发。现在是核对 ${carrier} 行李限额并开始准备打包清单的最佳时机。`,
        bullets: [
          `核实 ${carrier} 的随身携带与托运行李官方件数和重量上限。`,
          '检查护照有效期及目的地入境证件 / 电子签证要求。',
          '在 GateReady 中开始为每件行李建立物品清单。'
        ]
      }
    },
    '7_DAYS': {
      en: {
        tag: '7 Days Before Departure',
        title: `1 week until ${destination}`,
        lead: `One week left before "${tripName}" departs (${depDate} at ${depTime}). Tighten up weights and dimensions now.`,
        bullets: [
          'Confirm empty bag tare weights and per-bag weight margins.',
          'Review weather at your destination and adjust clothing counts.',
          'Double-check cabin power and electronics rules.'
        ]
      },
      fr: {
        tag: '7 jours avant le départ',
        title: `1 semaine avant ${destination}`,
        lead: `Il reste une semaine avant le départ de « ${tripName} » (${depDate} à ${depTime}). Vérifiez vos poids et dimensions dès maintenant.`,
        bullets: [
          'Confirmez le poids à vide de vos valises et votre marge restante.',
          'Vérifiez la météo prévue à destination et ajustez vos vêtements.',
          'Passez en revue les règles d’électronique et de cabine.'
        ]
      },
      zh: {
        tag: '出发前 7 天提醒',
        title: `距离前往 ${destination} 还有 1 周`,
        lead: `距离“${tripName}”出发（${depDate} ${depTime}）仅剩 1 周，建议现在复核箱包重量与尺寸。`,
        bullets: [
          '确认空箱皮重及各件行李的剩余可装载重量余量。',
          '查看目的地历史季节性气候规律并相应增减衣物。',
          '复核客舱电源规格及随身电子设备携带规定。'
        ]
      }
    },
    '3_DAYS': {
      en: {
        tag: '3 Days Before Departure',
        title: `3 days left — finalize ${destination}`,
        lead: `Departure for "${tripName}" is just 3 days away (${depDate} at ${depTime}). Complete your packing checklist now.`,
        bullets: [
          'Verify all 3-1-1 liquids fit in a single 1 L / 1 qt clear bag.',
          'Keep lithium batteries and power banks in carry-on luggage only.',
          'Print or save your QR bag tags in case a bag needs identification.'
        ]
      },
      fr: {
        tag: '3 jours avant le départ',
        title: `Plus que 3 jours — finalisez ${destination}`,
        lead: `Le départ pour « ${tripName} » est dans 3 jours (${depDate} à ${depTime}). Complétez votre liste de vérification dès maintenant.`,
        bullets: [
          'Vérifiez que tous vos liquides 3-1-1 tiennent dans un sac transparent de 1 L.',
          'Gardez les piles au lithium et batteries externes en cabine uniquement.',
          'Imprimez ou enregistrez vos étiquettes de bagages QR.'
        ]
      },
      zh: {
        tag: '出发前 3 天提醒',
        title: `还剩 3 天 — 请确认前往 ${destination} 的打包清单`,
        lead: `“${tripName}”将于 3 天后（${depDate} ${depTime}）出发，请抓紧完成打包核查清单。`,
        bullets: [
          '确认所有随身 3-1-1 液体均已装入 1 个 1 升透明密封袋（单瓶 ≤ 100 mL）。',
          '锂电池与移动电源务必放在随身行李中，切勿托运。',
          '打印或保存您的隐私保护二维码行李牌，以便必要时核验找回。'
        ]
      }
    },
    '24_HOURS': {
      en: {
        tag: '24 Hours Before Departure',
        title: `Final departure check: ${destination}`,
        lead: `You depart tomorrow (${depDate} at ${depTime}) for "${tripName}". Run through your final gate readiness check.`,
        bullets: [
          'Weigh packed bags and confirm carry-on sizing.',
          'Pack boarding passes, photo ID, passport, and cash/card essentials.',
          'Review your Gate Clearance Checklist inside GateReady.'
        ]
      },
      fr: {
        tag: '24 heures avant le départ',
        title: `Vérification finale avant le départ : ${destination}`,
        lead: `Vous partez demain (${depDate} à ${depTime}) pour « ${tripName} ». Effectuez votre dernière vérification avant l’embarquement.`,
        bullets: [
          'Pesez vos bagages remplis et confirmez le gabarit cabine.',
          'Préparez cartes d’embarquement, pièce d’identité, passeport et moyens de paiement.',
          'Passez en revue la liste de contrôle à la porte dans GateReady.'
        ]
      },
      zh: {
        tag: '出发前 24 小时提醒',
        title: `行前最后核对：${destination}`,
        lead: `您的“${tripName}”将于明天（${depDate} ${depTime}）启程，请完成最后的登机前检查。`,
        bullets: [
          '称重确认已打包行李并再次核对登机箱尺寸限制。',
          '备好登机牌、身份证件、护照及目的地所需现金与银行卡。',
          '在 GateReady 中逐项确认登机口通关准备清单。'
        ]
      }
    }
  };

  const localized = isFr
    ? copyMap[params.trigger].fr
    : isZh
    ? copyMap[params.trigger].zh
    : copyMap[params.trigger].en;
  const subject = `GateReady · ${localized.tag}: ${destination}`;
  const ctaLabel = isFr
    ? 'Ouvrir mon voyage dans GateReady'
    : isZh
    ? '在 GateReady 中打开我的行程'
    : 'Open My Trip in GateReady';
  const footerNote = isFr
    ? 'Vous recevez ce courriel car les alertes de départ GateReady sont activées pour votre compte.'
    : isZh
    ? '您收到此电子邮件是因为您的 GateReady 账户已开启行前电子邮件提醒服务。'
    : 'You are receiving this email because GateReady departure reminders are enabled for your account.';

  const bulletHtml = localized.bullets
    .map((b) => `<li style="margin:6px 0;color:#334155;">${escapeHtml(b)}</li>`)
    .join('');

  const html = `<!doctype html>
<html lang="${isFr ? 'fr-CA' : isZh ? 'zh-Hans' : 'en-CA'}">
<body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#4c1d95,#312e81);padding:20px 24px;color:#ffffff;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#fde68a;">${escapeHtml(localized.tag)}</p>
      <h1 style="margin:0;font-size:20px;line-height:1.3;">${escapeHtml(localized.title)}</h1>
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(localized.lead)}</p>
      <ul style="margin:0 0 20px;padding-left:20px;font-size:14px;line-height:1.5;">${bulletHtml}</ul>
      <a href="${appLink}" style="display:inline-block;padding:11px 18px;background:#7c3aed;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:13px;">${escapeHtml(ctaLabel)}</a>
    </div>
    <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
      ${escapeHtml(footerNote)}
    </div>
  </div>
</body>
</html>`;

  const text = `${localized.tag}\n${localized.title}\n\n${localized.lead}\n\n${localized.bullets
    .map((b) => `- ${b}`)
    .join('\n')}\n\n${ctaLabel}: ${appLink}`;

  return { subject, html, text };
}

export async function sendEmailViaConfiguredProvider(
  env: DepartureAlertsEnv,
  params: {
    to: string;
    subject: string;
    html: string;
    text: string;
    idempotencyKey?: string;
  }
): Promise<{ provider: 'resend' | 'sendgrid'; id?: string }> {
  const cleanEmail = params.to.trim();
  const sender = env.SENDER_EMAIL || DEFAULT_SENDER;
  const sendgridFrom = env.SENDGRID_FROM_EMAIL || 'alerts@gateready.ca';

  if (env.RESEND_API_KEY) {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    };
    if (params.idempotencyKey) {
      headers['Idempotency-Key'] = params.idempotencyKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 200);
    }

    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        from: sender,
        to: [cleanEmail],
        subject: params.subject,
        html: params.html,
        text: params.text
      })
    });

    const respText = await resp.text();
    if (!resp.ok) {
      console.error(`[DepartureAlerts] Resend API error status=${resp.status} to=${cleanEmail} body=${respText}`);
      throw Object.assign(new Error(`Resend API error (${resp.status}): ${respText}`), {
        statusCode: resp.status,
        provider: 'resend'
      });
    }

    let parsedId: string | undefined;
    try {
      const parsed = JSON.parse(respText);
      parsedId = parsed?.id;
    } catch {}

    console.log(`[DepartureAlerts] Resend response status=${resp.status} id=${parsedId || 'n/a'} to=${cleanEmail}`);
    return { provider: 'resend', id: parsedId };
  }

  if (env.SENDGRID_API_KEY) {
    const resp = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.SENDGRID_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: cleanEmail }] }],
        from: { email: sendgridFrom, name: 'GateReady' },
        subject: params.subject,
        content: [
          { type: 'text/plain', value: params.text },
          { type: 'text/html', value: params.html }
        ]
      })
    });

    if (resp.status === 202 || resp.ok) {
      console.log(`[DepartureAlerts] SendGrid response status=${resp.status} to=${cleanEmail}`);
      return { provider: 'sendgrid' };
    }

    const errText = await resp.text();
    console.error(`[DepartureAlerts] SendGrid API error status=${resp.status} to=${cleanEmail} body=${errText}`);
    throw Object.assign(new Error(`SendGrid API error (${resp.status}): ${errText}`), {
      statusCode: resp.status,
      provider: 'sendgrid'
    });
  }

  console.error('[DepartureAlerts] Missing RESEND_API_KEY / SENDGRID_API_KEY in runtime environment');
  throw Object.assign(new Error('Email provider is not configured on the server (missing RESEND_API_KEY).'), {
    provider: 'none'
  });
}

// --- Firestore REST helpers (zero-dependency Web Crypto RS256 service account + ID token) ---

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const clean = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

let cachedServiceToken: { token: string; expiresAtMs: number; projectId: string } | null = null;

async function getServiceAccountAccessToken(
  env: DepartureAlertsEnv
): Promise<{ token: string; projectId: string } | null> {
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    console.error('[DepartureAlerts] FIREBASE_SERVICE_ACCOUNT_JSON secret is missing from runtime environment.');
    return null;
  }
  const nowMs = Date.now();
  if (cachedServiceToken && cachedServiceToken.expiresAtMs - 120_000 > nowMs) {
    return { token: cachedServiceToken.token, projectId: cachedServiceToken.projectId };
  }

  let sa: { client_email?: string; private_key?: string; project_id?: string };
  try {
    sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
  } catch (err) {
    console.error('[DepartureAlerts] Invalid FIREBASE_SERVICE_ACCOUNT_JSON:', err);
    return null;
  }

  if (!sa.client_email || !sa.private_key) {
    console.error('[DepartureAlerts] FIREBASE_SERVICE_ACCOUNT_JSON is missing client_email or private_key.');
    return null;
  }
  const projectId = env.FIREBASE_PROJECT_ID || sa.project_id || DEFAULT_FIREBASE_PROJECT;
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      aud: 'https://oauth2.googleapis.com/token',
      scope: 'https://www.googleapis.com/auth/datastore',
      iat,
      exp
    })
  );
  const signingInput = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput)
  );
  const jwt = `${signingInput}.${base64UrlEncode(new Uint8Array(sig))}`;

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    }).toString()
  });

  if (!tokenResp.ok) {
    console.error('[DepartureAlerts] Failed minting Google access token:', await tokenResp.text());
    return null;
  }
  const tokenData = (await tokenResp.json()) as { access_token?: string; expires_in?: number };
  if (!tokenData.access_token) return null;

  cachedServiceToken = {
    token: tokenData.access_token,
    projectId,
    expiresAtMs: nowMs + (tokenData.expires_in || 3600) * 1000
  };
  return { token: cachedServiceToken.token, projectId };
}

function toFirestoreValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((v) => toFirestoreValue(v)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, Record<string, unknown>> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(v: any): any {
  if (!v || typeof v !== 'object') return null;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return String(v.stringValue);
  if ('arrayValue' in v) {
    const arr = Array.isArray(v.arrayValue?.values) ? v.arrayValue.values : [];
    return arr.map((item: any) => fromFirestoreValue(item));
  }
  if ('mapValue' in v) {
    const fields = v.mapValue?.fields || {};
    const out: Record<string, any> = {};
    for (const [k, fv] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(fv);
    }
    return out;
  }
  return null;
}

function firestoreDocToRecord(docJson: any): SubscriberAlertRecord | null {
  const fields = docJson?.fields;
  if (!fields) return null;
  const plain = fromFirestoreValue({ mapValue: { fields } });
  if (!plain || typeof plain.subscriberKey !== 'string') return null;
  const record: SubscriberAlertRecord = {
    subscriberKey: plain.subscriberKey,
    email: typeof plain.email === 'string' ? plain.email : '',
    lang: plain.lang === 'fr-CA' ? 'fr-CA' : plain.lang === 'zh-Hans' ? 'zh-Hans' : 'en-CA',
    tzOffsetMinutes: typeof plain.tzOffsetMinutes === 'number' ? plain.tzOffsetMinutes : 0,
    prefs: {
      enabled: plain.prefs?.enabled !== false,
      fourteenDaysNotice: plain.prefs?.fourteenDaysNotice !== false,
      sevenDaysNotice: plain.prefs?.sevenDaysNotice !== false,
      threeDaysNotice: plain.prefs?.threeDaysNotice !== false,
      twentyFourHoursNotice: plain.prefs?.twentyFourHoursNotice !== false
    },
    trips: Array.isArray(plain.trips) ? plain.trips : [],
    marks: [],
    sentMarks: plain.sentMarks && typeof plain.sentMarks === 'object' ? plain.sentMarks : {},
    failedMarks: plain.failedMarks && typeof plain.failedMarks === 'object' ? plain.failedMarks : {},
    updatedAt: typeof plain.updatedAt === 'string' ? plain.updatedAt : new Date().toISOString()
  };
  record.marks = computeMarksForSubscriber(record);
  return record;
}

async function readFromFirestore(
  subscriberKey: string,
  authToken: string,
  projectId: string
): Promise<SubscriberAlertRecord | null> {
  if (!subscriberKey || subscriberKey === 'guest' || !/^[a-zA-Z0-9_-]{1,128}$/.test(subscriberKey)) {
    return null;
  }
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${encodeURIComponent(
    subscriberKey
  )}/departure_alerts/schedule`;
  try {
    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!resp.ok) {
      if (resp.status !== 404) {
        console.error(`[DepartureAlerts] Firestore REST read failed status=${resp.status} key=${subscriberKey}`);
      }
      return null;
    }
    const data = await resp.json();
    return firestoreDocToRecord(data);
  } catch (err) {
    console.error(`[DepartureAlerts] Firestore REST read exception key=${subscriberKey}:`, err);
    return null;
  }
}

async function writeToFirestore(
  record: SubscriberAlertRecord,
  authToken: string,
  projectId: string
): Promise<boolean> {
  if (!record.subscriberKey || record.subscriberKey === 'guest' || !/^[a-zA-Z0-9_-]{1,128}$/.test(record.subscriberKey)) {
    return false;
  }
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${encodeURIComponent(
    record.subscriberKey
  )}/departure_alerts/schedule`;

  const fields = {
    subscriberKey: toFirestoreValue(record.subscriberKey),
    email: toFirestoreValue(record.email),
    lang: toFirestoreValue(record.lang),
    tzOffsetMinutes: toFirestoreValue(record.tzOffsetMinutes),
    prefs: toFirestoreValue(record.prefs),
    trips: toFirestoreValue(record.trips),
    sentMarks: toFirestoreValue(record.sentMarks),
    failedMarks: toFirestoreValue(record.failedMarks || {}),
    updatedAt: toFirestoreValue(record.updatedAt)
  };

  try {
    const resp = await fetch(url, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fields })
    });
    if (!resp.ok) {
      console.warn('[DepartureAlerts] Firestore REST write failed:', resp.status, await resp.text());
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[DepartureAlerts] Firestore REST write exception:', err);
    return false;
  }
}

async function readSubscriberRecord(
  env: DepartureAlertsEnv,
  subscriberKey: string,
  userBearerToken?: string
): Promise<SubscriberAlertRecord | null> {
  if (env.DEPARTURE_ALERTS_KV) {
    try {
      const raw = await env.DEPARTURE_ALERTS_KV.get(`sub:${subscriberKey}`);
      if (raw) {
        const parsed = JSON.parse(raw) as SubscriberAlertRecord;
        if (parsed && typeof parsed.subscriberKey === 'string') {
          parsed.marks = computeMarksForSubscriber(parsed);
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[DepartureAlerts] KV read error:', err);
    }
  }

  const sa = await getServiceAccountAccessToken(env);
  if (sa) {
    const fsRecord = await readFromFirestore(subscriberKey, sa.token, sa.projectId);
    if (fsRecord) return fsRecord;
  }

  if (userBearerToken) {
    const projectId = env.FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_PROJECT;
    const fsRecord = await readFromFirestore(subscriberKey, userBearerToken, projectId);
    if (fsRecord) return fsRecord;
  }

  return null;
}

async function persistSubscriberRecord(
  env: DepartureAlertsEnv,
  record: SubscriberAlertRecord,
  userBearerToken?: string
): Promise<{ storageMode: 'kv' | 'firestore' | 'none' }> {
  let stored = false;
  let storageMode: 'kv' | 'firestore' | 'none' = 'none';

  if (env.DEPARTURE_ALERTS_KV) {
    await env.DEPARTURE_ALERTS_KV.put(`sub:${record.subscriberKey}`, JSON.stringify(record));
    try {
      const idxRaw = await env.DEPARTURE_ALERTS_KV.get(KV_INDEX_KEY);
      const list: string[] = idxRaw ? JSON.parse(idxRaw) : [];
      if (!list.includes(record.subscriberKey)) {
        list.push(record.subscriberKey);
        await env.DEPARTURE_ALERTS_KV.put(KV_INDEX_KEY, JSON.stringify(list.slice(-5000)));
      }
    } catch {}
    stored = true;
    storageMode = 'kv';
  }

  const sa = await getServiceAccountAccessToken(env);
  if (sa) {
    const ok = await writeToFirestore(record, sa.token, sa.projectId);
    if (ok && !stored) {
      stored = true;
      storageMode = 'firestore';
    }
  } else if (userBearerToken) {
    const projectId = env.FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_PROJECT;
    const ok = await writeToFirestore(record, userBearerToken, projectId);
    if (ok && !stored) {
      stored = true;
      storageMode = 'firestore';
    }
  }

  return { storageMode };
}

export async function processDueMarksForRecord(
  env: DepartureAlertsEnv,
  record: SubscriberAlertRecord,
  userBearerToken?: string,
  nowMs = Date.now()
): Promise<{
  dueMarksCount: number;
  attemptedCount: number;
  sentCount: number;
  failedCount: number;
  errors: string[];
  updatedRecord: SubscriberAlertRecord;
}> {
  const errors: string[] = [];
  let dueMarksCount = 0;
  let attemptedCount = 0;
  let sentCount = 0;
  let failedCount = 0;
  let dirty = false;

  record.sentMarks = record.sentMarks || {};
  record.failedMarks = record.failedMarks || {};

  if (!record.email || !record.email.includes('@')) {
    record.marks = computeMarksForSubscriber(record, nowMs);
    return { dueMarksCount: 0, attemptedCount: 0, sentCount: 0, failedCount: 0, errors, updatedRecord: record };
  }

  const emailProviderConfigured = Boolean(env.RESEND_API_KEY || env.SENDGRID_API_KEY);
  const marks = computeMarksForSubscriber(record, nowMs);

  for (const mark of marks) {
    const toggleOn = Boolean(record.prefs?.enabled && record.prefs?.[MILESTONE_PREF_MAP[mark.trigger]]);
    if (!toggleOn) continue;
    if (record.sentMarks[mark.markKey]) continue;

    const trip = record.trips.find((t) => t.id === mark.tripId);
    if (!trip || isDemoAlertTrip(trip)) continue;

    if (
      !isDepartureMarkDueInActiveWindow({
        departureDate: trip.departureDate,
        departureTime: trip.departureTime,
        trigger: mark.trigger,
        tzOffsetMinutes: record.tzOffsetMinutes,
        nowMs
      })
    ) {
      continue;
    }

    dueMarksCount += 1;

    // Cross-worker KV duplicate guard
    if (env.DEPARTURE_ALERTS_KV) {
      const kvSent = await env.DEPARTURE_ALERTS_KV.get(`sent:${record.subscriberKey}:${mark.markKey}`);
      if (kvSent) {
        try {
          record.sentMarks[mark.markKey] = JSON.parse(kvSent);
          if (record.failedMarks[mark.markKey]) {
            delete record.failedMarks[mark.markKey];
          }
          dirty = true;
          continue;
        } catch {}
      }
    }

    const existingFailure = record.failedMarks[mark.markKey];
    if (existingFailure?.failedAt) {
      const msSinceFailure = nowMs - new Date(existingFailure.failedAt).getTime();
      const wasMissingProviderNowConfigured =
        emailProviderConfigured && existingFailure.reason.toLowerCase().includes('missing resend_api_key');
      if (!wasMissingProviderNowConfigured && msSinceFailure < 2 * 60 * 1000) {
        continue;
      }
    }

    attemptedCount += 1;
    try {
      const payload = buildDepartureAlertEmailContent({
        lang: record.lang,
        trip,
        trigger: mark.trigger
      });
      const dispatched = await sendEmailViaConfiguredProvider(env, {
        to: record.email,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
        idempotencyKey: `gateready_${record.subscriberKey}_${mark.markKey}`
      });

      const sentEntry: SentMarkRecord = {
        sentAt: new Date().toISOString(),
        provider: dispatched.provider,
        id: dispatched.id
      };
      record.sentMarks[mark.markKey] = sentEntry;
      if (record.failedMarks[mark.markKey]) {
        delete record.failedMarks[mark.markKey];
      }
      record.updatedAt = sentEntry.sentAt;
      sentCount += 1;
      dirty = true;

      if (env.DEPARTURE_ALERTS_KV) {
        await env.DEPARTURE_ALERTS_KV.put(
          `sent:${record.subscriberKey}:${mark.markKey}`,
          JSON.stringify(sentEntry)
        );
      }
    } catch (err: any) {
      const reason = toPlainLanguageFailureReason(err);
      const statusCode = typeof err?.statusCode === 'number' ? err.statusCode : undefined;
      const provider = typeof err?.provider === 'string' ? err.provider : undefined;
      const failedAt = new Date().toISOString();

      record.failedMarks[mark.markKey] = {
        failedAt,
        reason,
        ...(provider ? { provider } : {}),
        ...(statusCode ? { statusCode } : {})
      };
      record.updatedAt = failedAt;
      failedCount += 1;
      dirty = true;
      errors.push(`${mark.markKey}: ${err?.message || reason}`);
    }
  }

  record.marks = computeMarksForSubscriber(record, Date.now());
  if (dirty) {
    await persistSubscriberRecord(env, record, userBearerToken);
  }

  return { dueMarksCount, attemptedCount, sentCount, failedCount, errors, updatedRecord: record };
}

export function normalizeSyncPayload(body: any): {
  subscriberKey: string;
  email: string;
  lang: AlertLang;
  tzOffsetMinutes: number;
  prefs: ServerNotificationPrefs;
  trips: ServerAlertTripInput[];
} {
  const rawKey = typeof body?.subscriberKey === 'string' ? body.subscriberKey.trim() : 'default';
  const subscriberKey = (rawKey || 'default').slice(0, 128);
  const email = typeof body?.email === 'string' ? body.email.trim().slice(0, 200) : '';
  const lang: AlertLang = body?.lang === 'fr-CA' ? 'fr-CA' : body?.lang === 'zh-Hans' ? 'zh-Hans' : 'en-CA';
  const tzOffsetMinutes =
    typeof body?.tzOffsetMinutes === 'number' && Number.isFinite(body.tzOffsetMinutes)
      ? Math.max(-840, Math.min(840, Math.round(body.tzOffsetMinutes)))
      : 0;

  const rawPrefs = body?.prefs && typeof body.prefs === 'object' ? body.prefs : {};
  const prefs: ServerNotificationPrefs = {
    enabled: rawPrefs.enabled !== false,
    fourteenDaysNotice: rawPrefs.fourteenDaysNotice !== false,
    sevenDaysNotice: rawPrefs.sevenDaysNotice !== false,
    threeDaysNotice: rawPrefs.threeDaysNotice !== false,
    twentyFourHoursNotice: rawPrefs.twentyFourHoursNotice !== false
  };

  const rawTrips = Array.isArray(body?.trips) ? body.trips.slice(0, 50) : [];
  const trips: ServerAlertTripInput[] = rawTrips
    .filter(
      (t: any) =>
        t &&
        typeof t === 'object' &&
        typeof t.id === 'string' &&
        typeof t.departureDate === 'string' &&
        !t.isDemo &&
        !String(t.id).startsWith('demo-')
    )
    .map((t: any) => ({
      id: String(t.id).slice(0, 128),
      name: String(t.name || 'Trip').slice(0, 140),
      destinationCity: typeof t.destinationCity === 'string' ? t.destinationCity.slice(0, 120) : undefined,
      companyName: typeof t.companyName === 'string' ? t.companyName.slice(0, 120) : undefined,
      travelType: typeof t.travelType === 'string' ? t.travelType.slice(0, 32) : undefined,
      departureDate: String(t.departureDate).slice(0, 20),
      departureTime: typeof t.departureTime === 'string' ? t.departureTime.slice(0, 16) : undefined,
      isArchived: Boolean(t.isArchived),
      isDemo: Boolean(t.isDemo)
    }));

  return { subscriberKey, email, lang, tzOffsetMinutes, prefs, trips };
}

export async function handleSyncAlertsRequest(
  env: DepartureAlertsEnv,
  body: any,
  userBearerToken?: string
) {
  const normalized = normalizeSyncPayload(body);
  const existing = await readSubscriberRecord(env, normalized.subscriberKey, userBearerToken);

  const mergedSentMarks: Record<string, SentMarkRecord> = {
    ...(existing?.sentMarks || {})
  };
  const mergedFailedMarks: Record<string, FailedMarkRecord> = {};
  if (existing?.failedMarks) {
    for (const [k, v] of Object.entries(existing.failedMarks)) {
      if (!mergedSentMarks[k]) {
        mergedFailedMarks[k] = v;
      }
    }
  }

  const record: SubscriberAlertRecord = {
    subscriberKey: normalized.subscriberKey,
    email: normalized.email,
    lang: normalized.lang,
    tzOffsetMinutes: normalized.tzOffsetMinutes,
    prefs: normalized.prefs,
    trips: normalized.trips,
    marks: [],
    sentMarks: mergedSentMarks,
    failedMarks: mergedFailedMarks,
    updatedAt: new Date().toISOString()
  };
  record.marks = computeMarksForSubscriber(record);

  const { storageMode } = await persistSubscriberRecord(env, record, userBearerToken);
  const { dueMarksCount, attemptedCount, sentCount, failedCount, errors, updatedRecord } = await processDueMarksForRecord(
    env,
    record,
    userBearerToken
  );

  const nowIso = new Date().toISOString();
  console.log(
    '[DepartureAlertsSync]',
    JSON.stringify({
      ranAt: nowIso,
      subscriberKey: updatedRecord.subscriberKey,
      storageMode,
      dueMarksCount,
      attemptedCount,
      sentCount,
      failedCount,
      emailProviderConfigured: Boolean(env.RESEND_API_KEY || env.SENDGRID_API_KEY)
    })
  );

  return {
    ok: true,
    subscriberKey: updatedRecord.subscriberKey,
    email: updatedRecord.email,
    marks: updatedRecord.marks,
    sentMarks: updatedRecord.sentMarks,
    failedMarks: updatedRecord.failedMarks || {},
    dueMarksCount,
    attemptedCount,
    sentNow: sentCount,
    failedNow: failedCount,
    deliveryErrors: errors.length > 0 ? errors : undefined,
    emailProviderConfigured: Boolean(env.RESEND_API_KEY || env.SENDGRID_API_KEY),
    storageMode,
    updatedAt: updatedRecord.updatedAt,
    lastCheckAt: nowIso,
    nextCheckAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    serverTime: nowIso
  };
}

export async function handleStatusAlertsRequest(
  env: DepartureAlertsEnv,
  subscriberKey: string,
  userBearerToken?: string
) {
  const cleanKey = (subscriberKey || 'default').trim().slice(0, 128);
  let record = await readSubscriberRecord(env, cleanKey, userBearerToken);
  let errors: string[] = [];

  if (record) {
    const processed = await processDueMarksForRecord(env, record, userBearerToken);
    record = processed.updatedRecord;
    errors = processed.errors;
  }

  const nowIso = new Date().toISOString();
  return {
    ok: true,
    subscriberKey: cleanKey,
    email: record?.email || '',
    marks: record ? computeMarksForSubscriber(record) : [],
    sentMarks: record?.sentMarks || {},
    failedMarks: record?.failedMarks || {},
    deliveryErrors: errors.length > 0 ? errors : undefined,
    emailProviderConfigured: Boolean(env.RESEND_API_KEY || env.SENDGRID_API_KEY),
    persistentStoreConfigured: Boolean(env.DEPARTURE_ALERTS_KV || env.FIREBASE_SERVICE_ACCOUNT_JSON),
    updatedAt: record?.updatedAt || null,
    lastCheckAt: nowIso,
    nextCheckAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    serverTime: nowIso
  };
}

export async function processAllDueSubscribers(
  env: DepartureAlertsEnv
): Promise<{
  ranAt: string;
  checkedSubscribers: number;
  dueMarksCount: number;
  attemptedCount: number;
  sentCount: number;
  failedCount: number;
  errors: string[];
}> {
  const ranAt = new Date().toISOString();
  let checkedSubscribers = 0;
  let dueMarksCount = 0;
  let attemptedCount = 0;
  let sentCount = 0;
  let failedCount = 0;
  const errors: string[] = [];
  const processedKeys = new Set<string>();

  if (!env.RESEND_API_KEY && !env.SENDGRID_API_KEY) {
    const msg = 'Missing RESEND_API_KEY (and SENDGRID_API_KEY) runtime secret — email alerts cannot be delivered.';
    console.error(`[DepartureAlertsSweep] ${msg}`);
    errors.push(msg);
  }

  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const msg = 'Missing FIREBASE_SERVICE_ACCOUNT_JSON runtime secret — Firestore departure_alerts sweep is unavailable.';
    console.error(`[DepartureAlertsSweep] ${msg}`);
    errors.push(msg);
  }

  // 1. Scan Cloudflare KV index if bound
  if (env.DEPARTURE_ALERTS_KV) {
    try {
      const idxRaw = await env.DEPARTURE_ALERTS_KV.get(KV_INDEX_KEY);
      const keys: string[] = idxRaw ? JSON.parse(idxRaw) : [];
      for (const key of keys) {
        if (!key || processedKeys.has(key)) continue;
        processedKeys.add(key);
        const raw = await env.DEPARTURE_ALERTS_KV.get(`sub:${key}`);
        if (!raw) continue;
        try {
          const rec = JSON.parse(raw) as SubscriberAlertRecord;
          checkedSubscribers += 1;
          const res = await processDueMarksForRecord(env, rec);
          dueMarksCount += res.dueMarksCount;
          attemptedCount += res.attemptedCount;
          sentCount += res.sentCount;
          failedCount += res.failedCount;
          errors.push(...res.errors);
        } catch (err: any) {
          const msg = `kv:${key}: ${err?.message || String(err)}`;
          console.error(`[DepartureAlertsSweep] ${msg}`);
          errors.push(msg);
        }
      }
    } catch (err: any) {
      const msg = `kv_index: ${err?.message || String(err)}`;
      console.error(`[DepartureAlertsSweep] ${msg}`);
      errors.push(msg);
    }
  }

  // 2. Scan Firestore departure_alerts collectionGroup via service account if configured
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const sa = await getServiceAccountAccessToken(env);
    if (!sa) {
      const msg = 'Failed to obtain Google OAuth access token from FIREBASE_SERVICE_ACCOUNT_JSON.';
      console.error(`[DepartureAlertsSweep] ${msg}`);
      errors.push(msg);
    } else {
      try {
        const queryUrl = `https://firestore.googleapis.com/v1/projects/${sa.projectId}/databases/(default)/documents:runQuery`;
        const resp = await fetch(queryUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${sa.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'departure_alerts', allDescendants: true }],
              limit: 500
            }
          })
        });

        if (resp.ok) {
          const rows = (await resp.json()) as Array<{ document?: any }>;
          for (const row of rows) {
            if (!row?.document) continue;
            const rec = firestoreDocToRecord(row.document);
            if (!rec || processedKeys.has(rec.subscriberKey)) continue;
            processedKeys.add(rec.subscriberKey);
            checkedSubscribers += 1;
            const res = await processDueMarksForRecord(env, rec);
            dueMarksCount += res.dueMarksCount;
            attemptedCount += res.attemptedCount;
            sentCount += res.sentCount;
            failedCount += res.failedCount;
            errors.push(...res.errors);
          }
        } else {
          const bodyText = await resp.text();
          const msg = `firestore_query (${resp.status}): ${bodyText}`;
          console.error(`[DepartureAlertsSweep] ${msg}`);
          errors.push(msg);
        }
      } catch (err: any) {
        const msg = `firestore_scan: ${err?.message || String(err)}`;
        console.error(`[DepartureAlertsSweep] ${msg}`);
        errors.push(msg);
      }
    }
  }

  console.log(
    '[DepartureAlertsSweep] Complete:',
    JSON.stringify({
      ranAt,
      checkedSubscribers,
      dueMarksCount,
      attemptedCount,
      sentCount,
      failedCount,
      errorCount: errors.length
    })
  );
  if (errors.length > 0) {
    console.error('[DepartureAlertsSweep] Errors:', errors.join(' | '));
  }

  return { ranAt, checkedSubscribers, dueMarksCount, attemptedCount, sentCount, failedCount, errors };
}

export function extractBearerToken(request: Request): string | undefined {
  const header = request.headers.get('Authorization') || '';
  if (header.toLowerCase().startsWith('bearer ')) {
    const token = header.slice(7).trim();
    return token || undefined;
  }
  return undefined;
}
