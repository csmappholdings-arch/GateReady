import { AppLang } from '../i18n/config';

type LangOrBool = AppLang | boolean;

function resolveLang(langOrBool: LangOrBool): AppLang {
  if (langOrBool === 'zh-Hans' || langOrBool === 'fr-CA' || langOrBool === 'en-CA') {
    return langOrBool;
  }
  return langOrBool ? 'fr-CA' : 'en-CA';
}

export const LIQUIDS_PASS_LABEL = {
  en: 'Liquids Pass',
  fr: 'Liquides conformes',
  zh: '液体符合规定'
} as const;

export function getLiquidsPassLabel(langOrBool: LangOrBool, _sizeDetail?: string): string {
  const l = resolveLang(langOrBool);
  if (l === 'zh-Hans') return LIQUIDS_PASS_LABEL.zh;
  if (l === 'fr-CA') return LIQUIDS_PASS_LABEL.fr;
  return LIQUIDS_PASS_LABEL.en;
}

export const CLOUD_SYNC_LABEL = {
  en: 'Cloud Sync',
  fr: 'Synchro infonuagique',
  zh: '云端同步'
} as const;

export function getCloudSyncLabel(langOrBool: LangOrBool): string {
  const l = resolveLang(langOrBool);
  if (l === 'zh-Hans') return CLOUD_SYNC_LABEL.zh;
  if (l === 'fr-CA') return CLOUD_SYNC_LABEL.fr;
  return CLOUD_SYNC_LABEL.en;
}

export type CloudSyncStatusKey = 'synced' | 'syncing' | 'offline' | 'guest';

export const CLOUD_SYNC_STATUS_LABELS: Record<CloudSyncStatusKey, { en: string; fr: string; zh: string }> = {
  synced: { en: 'Cloud Connected', fr: 'Connecté', zh: '云端已连接' },
  syncing: { en: 'Syncing...', fr: 'Synchronisation…', zh: '同步中…' },
  offline: { en: 'Offline / Check Rules', fr: 'Hors ligne', zh: '离线 / 规则校验' },
  guest: { en: 'Local Only', fr: 'Local seulement', zh: '仅限本地保存' }
};

export function getCloudSyncStatusLabel(status: CloudSyncStatusKey, langOrBool: LangOrBool): string {
  const entry = CLOUD_SYNC_STATUS_LABELS[status] || CLOUD_SYNC_STATUS_LABELS.guest;
  const l = resolveLang(langOrBool);
  if (l === 'zh-Hans') return entry.zh;
  if (l === 'fr-CA') return entry.fr;
  return entry.en;
}

export const GUEST_CLOUD_SYNC_EXPLANATION = {
  en: 'Local Only — create a free account for cloud sync on every plan',
  fr: 'Local seulement — créez un compte gratuit pour la synchro sur tous les forfaits',
  zh: '仅限本地保存 — 创建免费账户即可在所有方案启用云端同步'
} as const;

export function getGuestCloudSyncExplanation(langOrBool: LangOrBool): string {
  const l = resolveLang(langOrBool);
  if (l === 'zh-Hans') return GUEST_CLOUD_SYNC_EXPLANATION.zh;
  if (l === 'fr-CA') return GUEST_CLOUD_SYNC_EXPLANATION.fr;
  return GUEST_CLOUD_SYNC_EXPLANATION.en;
}

export const SIGNED_IN_FREE_SYNC_LABEL = {
  en: 'Cloud Sync included on Free',
  fr: 'Synchro incluse sur le forfait Free',
  zh: '免费版已包含云端同步'
} as const;

export function getSignedInFreeSyncLabel(langOrBool: LangOrBool): string {
  const l = resolveLang(langOrBool);
  if (l === 'zh-Hans') return SIGNED_IN_FREE_SYNC_LABEL.zh;
  if (l === 'fr-CA') return SIGNED_IN_FREE_SYNC_LABEL.fr;
  return SIGNED_IN_FREE_SYNC_LABEL.en;
}
