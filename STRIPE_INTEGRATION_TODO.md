# Stripe Checkout Integration Guide

GateReady uses **Stripe Hosted Checkout** (`ui_mode: "hosted_page"`, `managed_payments: { enabled: true }`) and **Stripe Customer Portal** served directly from the Cloudflare Worker entry (`src/worker.ts`, configured via `wrangler.toml` with `keep_vars = true` and Workers Static Assets `./dist`) in production and mirrored in local Express (`server.ts`) for development, across both English (`/`) and French (`/fr/`) routes. Production deploys via `npm run deploy` (`scripts/deploy-worker.mjs`) bind all 10 required secrets with `wrangler secret put` prior to `npm run build && npx wrangler deploy`.

---

## Worker / Environment Variables (Exact Names)

All secrets and Stripe Price IDs must be read exclusively from environment / Cloudflare Worker secrets — never hardcoded in source code:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Client (`VITE_` build/runtime) | Stripe Publishable Key (`pk_live_...` / `pk_test_...`) |
| `STRIPE_SECRET_KEY` | Server / Worker secret | Stripe Secret Key (`sk_live_...` / `sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Server / Worker secret | Webhook signing secret (`whsec_...`) for `POST /api/webhook` |
| `STRIPE_PRICE_SILVER_MONTHLY` | Server / Worker secret | Stripe Price ID for Silver Monthly ($1.99 CAD/mo) |
| `STRIPE_PRICE_SILVER_YEARLY` | Server / Worker secret | Stripe Price ID for Silver Yearly ($19.99 CAD/yr) |
| `STRIPE_PRICE_GOLD_MONTHLY` | Server / Worker secret | Stripe Price ID for Gold Monthly ($3.99 CAD/mo) |
| `STRIPE_PRICE_GOLD_YEARLY` | Server / Worker secret | Stripe Price ID for Gold Yearly ($29.99 CAD/yr) |
| `STRIPE_PRICE_PLATINUM_MONTHLY` | Server / Worker secret | Stripe Price ID for Platinum Monthly ($4.99 CAD/mo) |
| `STRIPE_PRICE_PLATINUM_YEARLY` | Server / Worker secret | Stripe Price ID for Platinum Yearly ($39.99 CAD/yr) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Server / Worker secret | Firebase Service Account JSON used by `/api/webhook` and `/api/create-checkout-session` to read/write Firestore (`users/{uid}`, `users/{uid}/billing/stripe`, `stripe_customers/{customerId}`, `stripe_webhook_events/{eventId}`) |
| `FIREBASE_PROJECT_ID` | Optional server / Worker var | Defaults to `gate-ready-prod` (from `firebase-applet-config.json`) |
| `FIREBASE_WEB_API_KEY` | Optional server / Worker var | Defaults to project Firebase Web API key (`accounts:lookup` ID token verification) |
| `DOMAIN` / `APP_URL` | Optional server / Worker var | Public origin fallback (production defaults cleanly to request origin e.g. `https://gateready.ca`) |

---

## Endpoints Implemented (`functions/api/*` & `server.ts`)

1. **`POST /api/create-checkout-session`** (`functions/api/create-checkout-session.ts`)
   - Requires verified Firebase Auth ID token (`Authorization: Bearer <idToken>`).
   - Reads `STRIPE_SECRET_KEY` and `STRIPE_PRICE_{TIER}_{CYCLE}` from worker env.
   - Creates a fresh Stripe Checkout Session per request in **hosted mode** (`ui_mode: 'hosted_page'`, `mode: 'subscription'`) with **Managed Payments enabled** (`managed_payments[enabled]=true`).
   - Binds `client_reference_id` and `metadata[uid]` (plus `subscription_data[metadata][uid]`) to the Firebase user's UID.
   - Returns `{ id, url, managed_payments: { enabled: true } }`.
   - `success_url`: `${origin}[/fr]/return?session_id={CHECKOUT_SESSION_ID}&tier=${tier}&cycle=${cycle}`.
   - `cancel_url`: `${origin}[/fr]/pricing`.

2. **`POST /api/webhook`** (`functions/api/webhook.ts`)
   - Verifies `Stripe-Signature` against raw request payload (`STRIPE_WEBHOOK_SECRET`, 300s replay tolerance).
   - Claims event ID atomically in `stripe_webhook_events/{eventId}` for idempotency.
   - Handles:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_failed`
   - Grants or revokes `users/{uid}` subscription entitlement (`subscriptionTier`, `companionCap`, `subscriptionBillingCycle`, `isSubscribed`, `subscriptionExpiresAt`) and updates `users/{uid}/billing/stripe` + `stripe_customers/{customerId}`.
   - Emits structured JSON logs with event ID, type, outcome, and UID for every request.

3. **`POST /api/create-portal-session`** (`functions/api/create-portal-session.ts`)
   - Requires verified Firebase Auth ID token (`Authorization: Bearer <idToken>`).
   - Resolves the user's `stripeCustomerId` (from `users/{uid}/billing/stripe` or Stripe customer search/email fallback).
   - Creates a Stripe Billing Portal session (`POST /v1/billing_portal/sessions`) returning to the caller's EN/FR route.
   - Invoked by **"Manage subscription"** / **"Gérer l’abonnement"** in [src/components/Header.tsx](./src/components/Header.tsx).

4. **`GET /api/checkout-session-status`** (`functions/api/checkout-session-status.ts`)
   - Retrieves Checkout Session verification details (`status`, `payment_status`, `tier`, `cycle`, `customer_email`, `managed_payments`) for [src/pages/ReturnPage.tsx](./src/pages/ReturnPage.tsx).
