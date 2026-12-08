export const LIQUIDS_PASS_LABEL = {
  en: 'Liquids Pass',
  fr: 'Liquides conformes'
} as const;

export function getLiquidsPassLabel(isFr: boolean, sizeDetail?: string): string {
  const base = isFr ? LIQUIDS_PASS_LABEL.fr : LIQUIDS_PASS_LABEL.en;
  return sizeDetail ? `${base} (${sizeDetail})` : base;
}

export const CLOUD_SYNC_LABEL = {
  en: 'Cloud Sync',
  fr: 'Synchro infonuagique'
} as const;

export function getCloudSyncLabel(isFr: boolean): string {
  return isFr ? CLOUD_SYNC_LABEL.fr : CLOUD_SYNC_LABEL.en;
}

export type CloudSyncStatusKey = 'synced' | 'syncing' | 'offline' | 'guest';

export const CLOUD_SYNC_STATUS_LABELS: Record<CloudSyncStatusKey, { en: string; fr: string }> = {
  synced: { en: 'Cloud Connected', fr: 'Connecté' },
  syncing: { en: 'Syncing...', fr: 'Synchronisation…' },
  offline: { en: 'Offline / Check Rules', fr: 'Hors ligne' },
  guest: { en: 'Local Only', fr: 'Local seulement' }
};

export function getCloudSyncStatusLabel(status: CloudSyncStatusKey, isFr: boolean): string {
  const entry = CLOUD_SYNC_STATUS_LABELS[status] || CLOUD_SYNC_STATUS_LABELS.guest;
  return isFr ? entry.fr : entry.en;
}
