# GateReady Protected Modules & Regression Lock

Certain modules in GateReady govern live billing, Cloudflare Worker secret bindings, scheduled departure alert delivery, branded transactional emails, carrier allowance accuracy, and deliberate owner-controlled UI/product copy. These modules are protected so routine edits never reintroduce silent regressions.

---

## Protected Code Rule

Any change touching a file marked `PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md)` MUST satisfy **all four requirements (a)–(d)**:

1. **(a) Explicit justification:** State which specific bug or approved feature change requires touching the protected file and why a non-protected file cannot hold the change.
2. **(b) Scope containment:** Modify only the targeted lines needed for the approved change; never refactor, rename, or remove adjacent protected logic or secret bindings.
3. **(c) Bilingual & parity audit:** Confirm any user-facing change preserves exact `en-CA` and `fr-CA` parity and identical claims across React views, SSR HTML (`src/pages/serverPagesHtml.ts`, `src/pages/serverGuidesHtml.ts`, `src/i18n/pagesFr.ts`), and data sources.
4. **(d) Full regression verification:** Run `npm run verify` and `npm run build` cleanly after edits and include verification output in the change summary.

**Refusal rule:** Never touch any **Owner-Decided Control** listed below unless the site owner explicitly asks to change that specific item in writing.

---

## Protected Areas (1–9)

1. **Cloudflare Worker Secret Bindings (`wrangler.toml`):**
   - `keep_vars = true` MUST remain set.
   - `[secrets].required` MUST retain all 10 production secrets:
     - `STRIPE_SECRET_KEY`
     - `STRIPE_WEBHOOK_SECRET`
     - `STRIPE_PRICE_SILVER_MONTHLY`
     - `STRIPE_PRICE_SILVER_YEARLY`
     - `STRIPE_PRICE_GOLD_MONTHLY`
     - `STRIPE_PRICE_GOLD_YEARLY`
     - `STRIPE_PRICE_PLATINUM_MONTHLY`
     - `STRIPE_PRICE_PLATINUM_YEARLY`
     - `RESEND_API_KEY`
     - `FIREBASE_SERVICE_ACCOUNT_JSON`

2. **Scheduled Cron Handler (`src/worker.ts` `scheduled` & `[triggers]` `crons`):**
   - `crons = ["*/5 * * * *"]` and `scheduled()` delegating to `processAllDueSubscribers(env)` inside `ctx.waitUntil(...)`.

3. **Worker & Server API Routing (`src/worker.ts`, `server.ts`):**
   - Protected routes: `/api/create-checkout-session`, `/api/create-portal-session`, `/api/checkout-session-status`, `/api/webhook`, `/api/departure-alerts/sync`, `/api/departure-alerts/status`, `/api/departure-alerts/cron`, `/api/send-packing-list`, `/api/companion-invite-email`, `/api/send-verification-email`.
   - 301 edge/server redirects (`/guides` → `/airlines/`, `/fr/guides` → `/fr/airlines/`, `/airline-guides` → `/airlines/`, `/fr/airline-guides` → `/fr/airlines/`) MUST remain ahead of static asset fallback.
   - Do not expose debug environment endpoints (`/api/debug-env` must remain 404).

4. **Departure Alerts Timing & Demo Exclusion (`functions/lib/departureAlertsEngine.ts`, `src/utils/notifications.ts`):**
   - `isDepartureMarkDueInActiveWindow` MUST only fire when `calendarDays === TARGET_CALENDAR_DAYS_BY_TRIGGER[trigger]` (`14` → `14_DAYS`, `7` → `7_DAYS`, `3` → `3_DAYS`, `1` → `24_HOURS`) and `nowMs < departureMs`.
   - `isDemoAlertTrip` MUST exclude demo trips (`isDemo` or `id.startsWith('demo-')`) from syncing, scheduling, and delivery.

5. **Stripe CAD Checkout & Billing Portal (`functions/lib/stripeWorker.ts`):**
   - Checkout sessions MUST remain locked to `currency: 'cad'` across all 6 paid SKUs (`SILVER`/`GOLD`/`PLATINUM` × `monthly`/`yearly`).
   - Do NOT re-enable Stripe `managed_payments[enabled]` currency overrides.

6. **Branded Transactional Emails (`functions/lib/emailHandlers.ts`):**
   - Sender MUST remain `GateReady <alerts@gateready.ca>` via `RESEND_API_KEY` (with SendGrid fallback only if Resend is absent).
   - Account verification emails (`handleSendVerificationEmailRequest`) MUST use `returnOobLink: true` + Resend GateReady template (`Verify your email for GateReady` / `Vérifiez votre courriel pour GateReady`), never Firebase's default `project-552388040767` emailer.

7. **Owner-Decided Header, Banner & Decluttered Controls (`src/components/Header.tsx`, `src/components/PublicHeader.tsx`, `src/components/TripBanner.tsx`):**
   - Keep `"Log In / Create Account"` / `"Se connecter / Créer un compte"` label unchanged.
   - Keep banner with Plans link + language slider (no Free Account entry point in banner).
   - Keep the top-bar `"Free Month"` pill **ABSENT**.

8. **Referral & Pricing Constants (`src/data/planEntitlements.ts`, `src/i18n/faqFr.ts`):**
   - Referral terms: `$4.99` Platinum both ways, instant on signup.
   - Plan pricing amounts: `$0`, `$1.99/mo` or `$19.99/yr` (Silver), `$3.99/mo` or `$29.99/yr` (Gold), `$4.99/mo` or `$39.99/yr` (Platinum).

9. **Airline & Aircraft Counts + Allowance Parity (`src/data/allowances.ts`, `src/data/baggageFeeData.ts`, `src/data/airlineFareFamilies.ts`, `src/data/aircraftData.ts`):**
   - `56` airlines (`55 active + 1 archived` Spirit Airlines) and `10` aircraft families.
   - British Airways checked bag allowance `50 lbs (23 kg)` consistently; 40 lb carriers (Frontier/Spirit) `41–70 lbs` overweight tier; Allegiant no numeric carry-on weight limit; ANA/JAL `22 lb (10 kg)` combined cabin pool wording across Luggage, Checklists, Summaries, and Print Manifests.

---

## Manual Post-Deploy Checklist

After every production Cloudflare Worker deploy, verify live:
1. `GET https://gateready.ca/guides` returns `301` → `https://gateready.ca/airlines/` (and `/fr/guides` → `301` → `/fr/airlines/`).
2. `GET https://gateready.ca/api/debug-env` returns `404`.
3. `POST https://gateready.ca/api/create-checkout-session` succeeds in **CAD** across all 6 paid SKUs.
4. `GET https://gateready.ca/api/departure-alerts/status?subscriberKey=probe` reports `"emailProviderConfigured": true` and `"persistentStoreConfigured": true`.
5. `GET https://gateready.ca/airlines/british-airways-baggage-fees` and `/fr/airlines/...` both show `50 lbs (23 kg)` / `50 lb (23 kg)` in table and direct summary.
6. New email signup sends a Resend email from `GateReady <alerts@gateready.ca>` titled `"Verify your email for GateReady"` with no `project-552388040767` branding.
