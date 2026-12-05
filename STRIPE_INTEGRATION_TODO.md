# Stripe Checkout Integration Guide

This codebase has been updated to remove Lemon Squeezy and integrate the **Stripe Checkout Embedded Form** (`ui_mode: "form"`, Stripe.js Dahlia `2026-03-25.dahlia`) across both English (`/`) and French (`/fr/`) routes.

---

## Values to Replace

Replace the placeholder values below in your environment configuration (and verify defaults in [server.ts](./server.ts) and [.env.example](./.env.example)) before testing or deploying live payments:

| Parameter / Variable | Current Placeholder / Default | What to Set | Where |
| --- | --- | --- | --- |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_test_...` | Your Stripe Publishable Key (`pk_test_...` or `pk_live_...`) | [.env.example](./.env.example) |
| `STRIPE_SECRET_KEY` | `sk_test_...` | Your Stripe Secret Key (`sk_test_...` or `sk_live_...`, server-only) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Webhook signing secret from Stripe CLI / Dashboard (`whsec_...`) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_PRICE_SILVER_MONTHLY` | `price_1UjLPnIV450MGegNeYFBbu4r` (configured) | Override via env var if needed ($1.99/mo) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_PRICE_SILVER_YEARLY` | `price_1UjLLpIV450MGegNqcDFoz4j` (configured) | Override via env var if needed ($19.99/yr) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_PRICE_GOLD_MONTHLY` | `price_1UjLPIIV450MGegNwNWXZIsX` (configured) | Override via env var if needed ($3.99/mo) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_PRICE_GOLD_YEARLY` | `price_1UjLMUIV450MGegNneah8a0C` (configured) | Override via env var if needed ($29.99/yr) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_PRICE_PLATINUM_MONTHLY` | `price_1UjLNjIV450MGegNYRKtsw1A` (configured) | Override via env var if needed ($4.99/mo) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_PRICE_PLATINUM_YEARLY` | `price_1UjLKxIV450MGegNe1e4yZnT` (configured) | Override via env var if needed ($39.99/yr) | [.env.example](./.env.example), [server.ts](./server.ts) |
| `STRIPE_PRICE_ID` | `price_...` | Optional fallback recurring Stripe Price ID if tier-specific vars are omitted | [.env.example](./.env.example), [server.ts](./server.ts) |
| `DOMAIN` | `http://localhost:3000` (or `APP_URL` / request host fallback) | Public origin (e.g. `https://gateready.ca`) used to construct `return_url` | [.env.example](./.env.example), [server.ts](./server.ts) |
| `mode` (`sessions.create`) | `"subscription"` | Recurring subscription mode for Silver/Gold/Platinum plans | [server.ts](./server.ts) |
| `return_url` (`sessions.create`) | `${domain}[/fr]/return?session_id={CHECKOUT_SESSION_ID}&tier=${tier}&cycle=${cycle}` | Production return destination after checkout completion | [server.ts](./server.ts) |
| `line_items[0].price` (`sessions.create`) | Resolved from `STRIPE_PRICE_{TIER}_{CYCLE}` | Live or test recurring Price ID matching each plan & billing cycle | [server.ts](./server.ts) |

---

## Configured Parameters

The Checkout Session creation call in [server.ts](./server.ts) and the Dahlia Checkout Form client in [src/lib/stripeCheckout.ts](./src/lib/stripeCheckout.ts) and [src/components/StripeCheckoutModal.tsx](./src/components/StripeCheckoutModal.tsx) are configured with these exact parameters:

| Location | Parameter | Configured Value | Notes |
| --- | --- | --- | --- |
| [server.ts](./server.ts) | `apiVersion` | `'2026-03-25.dahlia'` | Pinned Dahlia API version on `Stripe` client |
| [server.ts](./server.ts) | `ui_mode` | `'form'` | Enables Embedded Checkout Form (`client_secret`) |
| [server.ts](./server.ts) | `billing_address_collection` | `'auto'` | Collects billing address when required for tax/payment |
| [server.ts](./server.ts) | `phone_number_collection` | `{ enabled: false }` | Phone field disabled |
| [server.ts](./server.ts) | `automatic_tax` | `{ enabled: true }` | Automatic Stripe Tax calculation (ensure tax registration is active in Stripe Dashboard) |
| [server.ts](./server.ts) | `payment_method_collection` | `'always'` | Applied for `mode: 'subscription'` |
| [server.ts](./server.ts) | `submit_type` | `'auto'` | Standard automatic submit button behavior |
| [server.ts](./server.ts) | `name_collection` | `{ individual: { enabled: true }, business: { enabled: true, optional: true } }` | Collects full name and optional business name |
| [server.ts](./server.ts) | `saved_payment_method_options` | `{ payment_method_save: 'enabled' }` | Allows Link / saved payment methods |
| [server.ts](./server.ts) | `integration_identifier` | `'custom_embedded_web_0001'` | Checkout embedded integration identifier |
| [src/lib/stripeCheckout.ts](./src/lib/stripeCheckout.ts) | `appearance` | `{ theme: 'stripe', labels: 'auto', inputs: 'spaced' }` | Passed into `stripe.initCheckoutFormSdk({ clientSecret, appearance })` |
| [src/components/StripeCheckoutModal.tsx](./src/components/StripeCheckoutModal.tsx) | `createForm` | `{ layout: 'expanded' }` | Mounted to `#checkout-form` and wired via `form.on('confirm', ...)` + `actions.confirm({ formConfirmEvent: event })` |

---

## Setup and Next Steps

### 1. Environment Variables & Secrets
1. Copy values from [.env.example](./.env.example) into your local `.env` or hosting secret manager (`VITE_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `DOMAIN`, and the 6 `STRIPE_PRICE_*` recurring Price IDs).
2. Keep `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `STRIPE_PRICE_*` strictly server-side (`process.env`). Only `VITE_STRIPE_PUBLISHABLE_KEY` uses the `VITE_` prefix for browser initialization.

### 2. Installed Packages & Architecture Overview
- **SDK installed**: `stripe` (`^23.2.0`) is already installed in [package.json](./package.json).
- **Script tag**: [index.html](./index.html) loads `https://js.stripe.com/dahlia/stripe.js` with `defer`.
- **Server endpoints** ([server.ts](./server.ts)):
  - `POST /api/webhook`: Mounted **before** `app.use(express.json(...))` with `express.raw({ type: 'application/json' })` for `stripe.webhooks.constructEvent(...)`. Handles `checkout.session.completed`, `customer.subscription.updated`, and `customer.subscription.deleted`.
  - `POST /api/create-checkout-session`: Resolves the plan Price ID, optionally verifies the caller's Firebase ID token (`Authorization: Bearer ...`) to attach `uid`/`client_reference_id`, creates the Checkout Session (`ui_mode: 'form'`), and returns `{ client_secret }`.
  - `GET /api/checkout-session-status`: Verifies `session_id` server-side via `stripe.checkout.sessions.retrieve(sessionId)`.
- **Client flow**:
  - Pricing cards in [src/pages/PricingPage.tsx](./src/pages/PricingPage.tsx) and the upgrade modal in [src/components/SubscriptionModal.tsx](./src/components/SubscriptionModal.tsx) open [src/components/StripeCheckoutModal.tsx](./src/components/StripeCheckoutModal.tsx).
  - After payment confirmation, Stripe redirects to `/return?session_id=...` (or `/fr/return?session_id=...`), handled by [src/pages/ReturnPage.tsx](./src/pages/ReturnPage.tsx), which polls `/api/checkout-session-status` and unlocks the user's tier via `SubscriptionContext`.

### 3. Testing with Stripe CLI & Test Cards
- Forward local webhooks during development:
  ```bash
  stripe listen --forward-to localhost:3000/api/webhook
  ```
- Copy the generated `whsec_...` secret into `STRIPE_WEBHOOK_SECRET`.
- In Stripe test mode, use standard Stripe test cards:
  - Visa success: `4242 4242 4242 4242` (any future expiry, any 3-digit CVC)
  - 3D Secure authentication test: `4000 0025 0000 3155`
  - Declined card test: `4000 0000 0000 0002`

### 4. Production Fulfillment & Resources
- In [server.ts](./server.ts), extend the `POST /api/webhook` handler (`checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`) to persist subscription state directly to Firebase Firestore using `FIREBASE_SERVICE_ACCOUNT_JSON` if you want server-authoritative entitlement writes independent of the `/return` redirect.
- Ensure Stripe Tax origin address & tax registrations are configured in your Stripe Dashboard before enabling `automatic_tax: { enabled: true }` in live mode.
- **Stripe Support & Documentation**:
  - [https://support.stripe.com](https://support.stripe.com)
  - [https://docs.stripe.com/mcp](https://docs.stripe.com/mcp)
