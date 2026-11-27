# FitPilot AI

A premium, fully responsive AI fitness planner built with React, Vite and TypeScript.

**Tagline:** Your Body. Your Goals. Your AI Coach.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

Use the **demo account** on the login page (`demo@fitpilot.ai` / `demo1234`) to explore a fully populated profile with workouts, meal plans, progress history and achievements. You can also register a new account and complete the onboarding wizard to generate a personalized plan from scratch.

## Features

- Landing page with features, workout categories, testimonials and pricing
- Email/password and Google auth UI, validation and loading/error states
- 5-step fitness onboarding wizard collecting 16 profile fields
- Personalized 7-day workout plan generator (adapts to goal, level, equipment, location, frequency and session length)
- Full-screen workout mode with rest timer, completion tracking and summary
- Searchable exercise library (36 exercises) with filters, sorting and detail modals
- AI nutrition planner, food diary, calorie tracker and animated water tracker
- AI coach with Google Gemini (server-side key), selectable Gemini models, voice input and spoken replies, with a rule-based local fallback
- Progress charts, weight logging, goals and achievement badges
- Workout calendar, activity history and full profile/settings pages
- LocalStorage persistence, theme switching, toasts, empty/loading/error states
- Free/Pro/Elite subscriptions with Stripe and SSLCommerz hosted checkout, verification callbacks, per-account plan ownership, plan management and newsletter signup

## Payments (Stripe + SSLCommerz)

Real payments are handled by the small Express backend in `server/index.js`. All secrets stay on the server — no Stripe secret key or SSLCommerz store password is ever shipped to the browser.

1. Copy `.env.example` to `.env`.
2. Set `VITE_PAYMENT_API_URL=http://localhost:4242` for the frontend.
3. Add `STRIPE_SECRET_KEY` and (for webhooks) `STRIPE_WEBHOOK_SECRET`, and/or `SSLCOMMERZ_STORE_ID` + `SSLCOMMERZ_STORE_PASSWD` (`SSLCOMMERZ_SANDBOX=true` for testing).
4. Run the API and the app in separate terminals:

```bash
npm run server   # http://localhost:4242
npm run dev      # http://localhost:5173
```

The checkout modal detects which gateways are configured via `GET /api/config` and offers Stripe card checkout and/or SSLCommerz hosted checkout. After payment, the gateway returns the customer to `/payment/return`, where the backend verifies the session/validation ID before activating the subscription. Failures and cancellations are handled on `/payment/cancel`.

**Plan ownership:** subscriptions are stored inside each user's own state (`fitpilot_state_v1_<user-id>`). They are never shared across accounts. A checkout records the buyer's email/user ID; the return page only activates the plan when the signed-in account matches the buyer. If someone buys while logged out — or is signed in as a different account — the paid entitlement is saved as a pending claim and is attached only when the buyer signs in with the matching email. Logging out or switching accounts always shows the correct account's own plan.

If the payment backend is not configured, checkout falls back to a clearly labeled **Demo checkout** that activates the plan locally without charging anything. Prices are validated server-side against the plan catalog in `server/index.js`.

For SSLCommerz IPN callbacks, set `PUBLIC_API_URL` to a publicly reachable URL (e.g. an ngrok tunnel during development). Pending transactions are kept in memory for demonstration — use a database in production.

## AI coach, Gemini models & voice

Add `GEMINI_API_KEY` to `.env` (backend only — never a `VITE_` variable) and restart `npm run server`. The API then exposes:

- `GET /api/ai/models` — live list of Gemini models that support content generation
- `POST /api/ai/chat` — personalized chat with your profile and current plan as context

The Coach page has a model picker; without a configured key it falls back to a static model list and the built-in rule-based coach, clearly labeled as such. Voice input uses the browser Web Speech API (Chrome/Edge). Spoken replies can be enabled in Settings → AI Coach & Voice.

Without `GEMINI_API_KEY`, nothing is sent to Google and the local coach still works.

## Subscription tiers

Free/Pro/Elite features are actually enforced: Free gets a 3-day split, 12 exercises, 7-day history and 2 plan regenerations per month; Pro unlocks unlimited regenerations, the full library, meal planner/food diary, advanced analytics, the coach and calendar; Elite adds unlimited coach messages, macro coaching, priority generation, progress photos and custom meals. Locked areas show an upgrade prompt that opens checkout directly.

## Newsletter

Email signup appears on the landing CTA and footer. It validates the address, persists to LocalStorage, shows subscribed state and supports unsubscribing.

## Optional backend configuration

Copy `.env.example` to `.env` and fill in values if you want to connect real services:

- `VITE_AI_API_URL` — URL of a backend AI proxy. Never place secret API keys in frontend code. Without this, the app uses a built-in rule-based coach and clearly labels it as such.
- Firebase variables — when set, Firebase Auth and Firestore are initialized in `src/lib/firebase.ts`.

## Architecture

```
src/
  components/   common, layout, workout, nutrition, progress, subscription
  data/         exercises, meals, achievements, plans, demo data helpers
  hooks/        useTimer
  lib/          utilities, plan generator, nutrition, AI, payments, Firebase
  pages/        landing, onboarding, dashboard, workout, nutrition, coach, progress,
                calendar, history, settings, payment
  store/        AppContext (global state + LocalStorage persistence)
  types/        shared TypeScript types
server/
  index.js      Express payment API (Stripe + SSLCommerz, secrets stay here)
```

General fitness and nutrition information only — not medical advice.
