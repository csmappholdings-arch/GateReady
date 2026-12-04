import {
  DepartureAlertsEnv,
  processAllDueSubscribers
} from '../../../functions/lib/departureAlertsEngine';

interface WorkerCronEnv extends DepartureAlertsEnv {
  APP_ORIGIN?: string;
}

export default {
  async scheduled(
    controller: { scheduledTime: number; cron: string },
    env: WorkerCronEnv,
    _ctx: { waitUntil(promise: Promise<unknown>): void }
  ): Promise<void> {
    const runIso = new Date(controller?.scheduledTime || Date.now()).toISOString();
    console.log(`[DepartureAlertsCronWorker] Sweep started at ${runIso} (cron=${controller?.cron || 'manual'})`);

    if (!env.RESEND_API_KEY && !env.SENDGRID_API_KEY) {
      console.error('[DepartureAlertsCronWorker] Missing runtime secret RESEND_API_KEY (and SENDGRID_API_KEY).');
    }

    if (env.DEPARTURE_ALERTS_KV || env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      const result = await processAllDueSubscribers(env);
      console.log('[DepartureAlertsCronWorker] Direct sweep finished:', JSON.stringify(result));
      if (result.errors.length > 0) {
        console.error('[DepartureAlertsCronWorker] Sweep errors:', result.errors.join(' | '));
      }
      return;
    }

    console.error(
      '[DepartureAlertsCronWorker] Missing runtime secret FIREBASE_SERVICE_ACCOUNT_JSON (and DEPARTURE_ALERTS_KV binding).'
    );

    if (env.DEPARTURE_ALERTS_CRON_SECRET) {
      const origin = (env.APP_ORIGIN || 'https://gateready.ca').replace(/\/+$/, '');
      const resp = await fetch(`${origin}/api/departure-alerts/cron`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.DEPARTURE_ALERTS_CRON_SECRET}`,
          'Content-Type': 'application/json'
        }
      });
      const body = await resp.text();
      if (!resp.ok) {
        console.error(`[DepartureAlertsCronWorker] Remote sweep failed (${resp.status}):`, body);
      } else {
        console.log('[DepartureAlertsCronWorker] Remote sweep finished:', body);
      }
      return;
    }

    console.error(
      '[DepartureAlertsCronWorker] Missing both direct persistent storage (FIREBASE_SERVICE_ACCOUNT_JSON / DEPARTURE_ALERTS_KV) and DEPARTURE_ALERTS_CRON_SECRET fallback.'
    );
  }
};
