/**
 * FitPilot AI payment backend.
 *
 * IMPORTANT: Stripe secret keys and SSLCommerz store credentials live here,
 * never in the React frontend. Run with `npm run server`.
 */
import 'dotenv/config';
import express from 'express';
import Stripe from 'stripe';

const app = express();
const PORT = Number(process.env.PORT || 4242);
const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || FRONTEND_URL;

// Server-side source of truth — never trust a price supplied by the browser.
const PLANS = {
  free: { monthly: 0, yearly: 0 },
  pro: { monthly: 12, yearly: 115 },
  elite: { monthly: 24, yearly: 230 },
};

const geminiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const stripeKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeKey ? new Stripe(stripeKey) : null;
const ssl = {
  storeId: process.env.SSLCOMMERZ_STORE_ID,
  storePasswd: process.env.SSLCOMMERZ_STORE_PASSWD,
  sandbox: process.env.SSLCOMMERZ_SANDBOX !== 'false',
  currency: process.env.SSLCOMMERZ_CURRENCY || 'USD',
};
const sslBase = ssl.sandbox ? 'https://sandbox.sslcommerz.com' : 'https://securepay.sslcommerz.com';

// In-memory pending transactions. Swap for a database in production.
const pending = new Map();
const setPending = (id, data) => pending.set(id, { ...data, createdAt: Date.now() });
const getPending = (id) => {
  const record = pending.get(id);
  if (!record) return null;
  if (Date.now() - record.createdAt > 1000 * 60 * 60 * 24) { pending.delete(id); return null; }
  return record;
};

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', CLIENT_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Stripe webhooks need the raw body for signature verification.
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return res.status(501).json({ error: 'Stripe webhooks are not configured' });
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], secret);
  } catch (err) {
    return res.status(400).json({ error: `Invalid webhook signature: ${err.message}` });
  }
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const id = session.metadata?.transaction_id || session.id;
    const record = getPending(id);
    if (record) setPending(id, { ...record, paid: true, reference: session.payment_intent || session.id });
    console.log(`[stripe] payment completed for ${id}`);
  }
  res.json({ received: true });
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function priceFor(plan, cycle) {
  if (!PLANS[plan] || !['monthly', 'yearly'].includes(cycle)) return null;
  return PLANS[plan][cycle];
}

const API_PUBLIC_URL = (process.env.PUBLIC_API_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

function stripeReturnUrls(plan, cycle, extra = '') {
  const params = new URLSearchParams({ provider: 'stripe', plan, cycle });
  return {
    // Stripe only supplies the session ID if this placeholder is present.
    success_url: `${FRONTEND_URL}/payment/return?${params}&session_id={CHECKOUT_SESSION_ID}${extra}`,
    cancel_url: `${FRONTEND_URL}/payment/cancel?${params}`,
  };
}

function sslReturnUrls() {
  // SSLCommerz POSTs its result to these URLs, so they must be backend endpoints
  // that validate the transaction and then redirect to the frontend with GET params.
  return {
    success_url: `${API_PUBLIC_URL}/api/sslcommerz/success`,
    fail_url: `${API_PUBLIC_URL}/api/sslcommerz/fail`,
    cancel_url: `${API_PUBLIC_URL}/api/sslcommerz/cancel`,
    ipn_url: `${API_PUBLIC_URL}/api/sslcommerz/ipn`,
  };
}

function gatewayRedirect(res, path, fields) {
  const params = new URLSearchParams({ provider: 'sslcommerz' });
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) params.set(key, String(value));
  });
  res.redirect(303, `${FRONTEND_URL}/payment/${path}?${params}`);
}

const cleanEmail = (value) => (typeof value === 'string' && /^\S+@\S+\.\S+$/.test(value.trim()) ? value.trim().toLowerCase() : '');

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'fitpilot-payments' }));

app.get('/api/config', (_req, res) => {
  res.json({
    stripe: Boolean(stripe),
    sslcommerz: Boolean(ssl.storeId && ssl.storePasswd),
    sslEnvironment: ssl.sandbox ? 'sandbox' : 'live',
    gemini: Boolean(geminiKey),
    defaultModel: geminiModel,
    frontendUrl: FRONTEND_URL,
  });
});

// Lists the Gemini models available to this API key (only content-generating ones).
app.get('/api/ai/models', async (_req, res) => {
  if (!geminiKey) return res.status(501).json({ error: 'Gemini is not configured on the server' });
  try {
    const response = await fetch(`${GEMINI_BASE}/models?key=${encodeURIComponent(geminiKey)}`);
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || 'Could not list Gemini models' });
    const models = (data.models || [])
      .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
      .map((m) => ({
        id: String(m.name).replace(/^models\//, ''),
        name: m.displayName || String(m.name).replace(/^models\//, ''),
        description: m.description || '',
      }));
    res.json({ models, defaultModel: geminiModel });
  } catch (err) {
    res.status(502).json({ error: 'Could not reach the Gemini API' });
  }
});

app.post('/api/ai/chat', async (req, res) => {
  if (!geminiKey) return res.status(501).json({ error: 'Gemini is not configured on the server' });
  const { message, history = [], profile, plan, model } = req.body || {};
  if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'A message is required' });
  const chosen = typeof model === 'string' && /^[a-zA-Z0-9._-]+$/.test(model) ? model : geminiModel;

  const context = profile ? {
    name: profile.fullName,
    goal: profile.primaryGoal,
    level: profile.fitnessLevel,
    location: profile.workoutLocation,
    daysPerWeek: profile.workoutDays,
    sessionMinutes: profile.sessionDuration,
    dietaryPreference: profile.dietaryPreference,
    currentWeight: profile.currentWeight,
    targetWeight: profile.targetWeight,
  } : {};
  const planContext = plan ? {
    title: plan.title,
    goal: plan.goal,
    level: plan.level,
    daysPerWeek: plan.daysPerWeek,
    today: plan.days?.find((d) => !d.isRest)?.title,
  } : {};

  const systemPrompt = [
    'You are FitPilot AI, a friendly, practical fitness and nutrition coach.',
    'Give concise, actionable advice in Markdown with short bullet lists. Never claim to be a doctor.',
    'State that this is general information and not medical advice when relevant. Never prescribe extreme calorie restriction.',
    `User profile: ${JSON.stringify(context)}`,
    `Current training plan: ${JSON.stringify(planContext)}`,
  ].join('\n');

  const contents = [
    ...(Array.isArray(history) ? history.slice(-12) : [])
      .filter((m) => m && typeof m.content === 'string')
      .map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content.slice(0, 4000) }] })),
    { role: 'user', parts: [{ text: message.slice(0, 4000) }] },
  ];

  try {
    const response = await fetch(`${GEMINI_BASE}/models/${encodeURIComponent(chosen)}:generateContent?key=${encodeURIComponent(geminiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      }),
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || 'Gemini request failed' });
    const content = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
    if (!content) return res.status(502).json({ error: 'Gemini returned an empty response' });
    res.json({ content, model: chosen, source: 'gemini' });
  } catch (err) {
    console.error('[gemini] chat failed:', err);
    res.status(502).json({ error: 'Could not reach the Gemini API' });
  }
});

app.post('/api/payments/stripe/create-session', async (req, res) => {
  if (!stripe) return res.status(501).json({ error: 'Stripe is not configured on the server' });
  const { plan, cycle, email, name, userId } = req.body || {};
  const buyerEmail = cleanEmail(email);
  const amount = priceFor(plan, cycle);
  if (amount === null) return res.status(400).json({ error: 'Invalid plan or billing cycle' });
  if (amount === 0) return res.status(400).json({ error: 'The free plan does not require a payment session' });
  try {
    const transactionId = `fp_stripe_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const { success_url, cancel_url } = stripeReturnUrls(plan, cycle, `&transaction_id=${transactionId}&email=${encodeURIComponent(buyerEmail)}`);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: buyerEmail || undefined,
      client_reference_id: transactionId,
      metadata: { transaction_id: transactionId, plan, cycle, email: buyerEmail, userId: userId || '' },
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(amount * 100),
          product_data: {
            name: `FitPilot AI ${plan.charAt(0).toUpperCase() + plan.slice(1)} — ${cycle === 'yearly' ? 'Annual' : 'Monthly'}`,
            description: 'Personalized AI fitness and nutrition subscription',
          },
        },
      }],
      success_url,
      cancel_url,
    });
    setPending(transactionId, { plan, cycle, amount, paid: false, provider: 'stripe', email: buyerEmail, userId: userId || '' });
    res.json({ url: session.url, sessionId: session.id, transactionId });
  } catch (err) {
    console.error('[stripe] create session failed:', err);
    res.status(502).json({ error: 'Could not start Stripe checkout' });
  }
});

app.post('/api/payments/sslcommerz/create-session', async (req, res) => {
  if (!ssl.storeId || !ssl.storePasswd) return res.status(501).json({ error: 'SSLCommerz is not configured on the server' });
  const { plan, cycle, email, name, phone, address, userId } = req.body || {};
  const buyerEmail = cleanEmail(email);
  const amount = priceFor(plan, cycle);
  if (amount === null) return res.status(400).json({ error: 'Invalid plan or billing cycle' });
  if (amount === 0) return res.status(400).json({ error: 'The free plan does not require a payment session' });
  try {
    const transactionId = `fp_ssl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const { success_url, fail_url, cancel_url, ipn_url } = sslReturnUrls();
    const body = new URLSearchParams({
      store_id: ssl.storeId,
      store_passwd: ssl.storePasswd,
      total_amount: amount.toFixed(2),
      currency: ssl.currency,
      tran_id: transactionId,
      success_url,
      fail_url,
      cancel_url,
      ipn_url,
      cus_name: name || 'FitPilot Member',
      cus_email: buyerEmail || 'member@fitpilot.ai',
      cus_phone: phone || '01700000000',
      cus_add1: address || 'Dhaka',
      cus_city: 'Dhaka',
      cus_country: 'Bangladesh',
      shipping_method: 'NO',
      product_name: `FitPilot AI ${plan} plan`,
      product_category: 'Subscription',
      product_profile: 'non-physical-goods',
      num_of_item: '1',
      value_a: plan,
      value_b: cycle,
      value_c: transactionId,
      // SSLCommerz rejects JSON/braces in value_* fields — keep these plain strings.
      value_d: buyerEmail,
    });
    const response = await fetch(`${sslBase}/gwprocess/v4/api.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const data = await response.json();
    if (data.status !== 'SUCCESS' || !data.GatewayPageURL) {
      return res.status(502).json({ error: data.failedreason || 'Could not start SSLCommerz checkout' });
    }
    setPending(transactionId, { plan, cycle, amount, paid: false, provider: 'sslcommerz', email: buyerEmail, userId: userId || '' });
    res.json({ url: data.GatewayPageURL, transactionId, sessionKey: data.sessionkey });
  } catch (err) {
    console.error('[sslcommerz] create session failed:', err);
    res.status(502).json({ error: 'Could not start SSLCommerz checkout' });
  }
});

async function validateSsl(valId, tranId, amount) {
  const url = new URL(`${sslBase}/validator/api/validationserverAPI.php`);
  url.searchParams.set('val_id', valId);
  url.searchParams.set('store_id', ssl.storeId);
  url.searchParams.set('store_passwd', ssl.storePasswd);
  url.searchParams.set('format', 'json');
  const response = await fetch(url);
  const data = await response.json();
  const validStatus = ['VALID', 'VALIDATED'].includes(data.status);
  const validAmount = amount === undefined || Number(data.amount) === Number(amount);
  const validTran = !tranId || data.tran_id === tranId;
  return validStatus && validAmount && validTran ? data : null;
}

app.post('/api/sslcommerz/success', async (req, res) => {
  const body = req.body || {};
  const tranId = body.tran_id;
  const record = getPending(tranId);
  const baseFields = {
    plan: record?.plan || body.value_a || '',
    cycle: record?.cycle || body.value_b || '',
    val_id: body.val_id || '',
    tran_id: tranId || '',
    amount: body.amount || '',
    email: record?.email || '',
    status: body.status || '',
  };
  let validated = false;
  if (body.status === 'VALID' && body.val_id) {
    try {
      const result = await validateSsl(body.val_id, tranId, body.amount);
      validated = Boolean(result);
      if (validated && record) setPending(tranId, { ...record, paid: true, reference: body.val_id });
      console.log(`[sslcommerz] success callback ${tranId}: ${validated ? 'validated' : 'validation failed'}`);
    } catch (err) {
      console.error('[sslcommerz] success validation failed:', err);
    }
  }
  if (!validated) {
    return gatewayRedirect(res, 'cancel', { ...baseFields, reason: 'Payment could not be validated' });
  }
  gatewayRedirect(res, 'return', baseFields);
});

app.post('/api/sslcommerz/fail', (req, res) => {
  const body = req.body || {};
  const record = getPending(body.tran_id);
  gatewayRedirect(res, 'cancel', {
    plan: record?.plan || body.value_a || '',
    cycle: record?.cycle || body.value_b || '',
    tran_id: body.tran_id || '',
    email: record?.email || '',
    reason: body.failedreason || 'Payment failed at the gateway',
  });
});

app.post('/api/sslcommerz/cancel', (req, res) => {
  const body = req.body || {};
  const record = getPending(body.tran_id);
  gatewayRedirect(res, 'cancel', {
    plan: record?.plan || body.value_a || '',
    cycle: record?.cycle || body.value_b || '',
    tran_id: body.tran_id || '',
    email: record?.email || '',
    reason: 'Payment was canceled',
  });
});

app.post('/api/sslcommerz/ipn', async (req, res) => {
  if (!ssl.storeId) return res.status(501).send('Not configured');
  const { val_id, tran_id, amount, status } = req.body || {};
  if (status === 'VALID' && val_id) {
    try {
      const validation = await validateSsl(val_id, tran_id, amount);
      if (validation) {
        const record = getPending(tran_id);
        if (record) setPending(tran_id, { ...record, paid: true, reference: val_id });
        console.log(`[sslcommerz] IPN validated for ${tran_id}`);
      }
    } catch (err) {
      console.error('[sslcommerz] IPN validation failed:', err);
    }
  }
  res.send('IPN_HANDLED');
});

app.get('/api/payments/verify', async (req, res) => {
  const { transaction_id, session_id, val_id, tran_id, amount } = req.query;
  // If the provider param was lost, infer it from the gateway's own fields.
  const provider = req.query.provider || (val_id || tran_id ? 'sslcommerz' : session_id ? 'stripe' : '');
  if (provider === 'stripe') {
    if (!stripe) return res.status(501).json({ error: 'Stripe is not configured' });
    if (!session_id) return res.status(400).json({ error: 'Missing session_id' });
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      const id = session.metadata?.transaction_id || transaction_id;
      const record = getPending(id);
      const paid = session.payment_status === 'paid';
      if (paid && record) setPending(id, { ...record, paid: true, reference: session.payment_intent || session.id });
      return res.json({
        paid,
        plan: record?.plan || session.metadata?.plan,
        cycle: record?.cycle || session.metadata?.cycle,
        email: record?.email || session.metadata?.email || '',
        userId: record?.userId || session.metadata?.userId || '',
        reference: session.payment_intent || session.id,
        provider: 'stripe',
      });
    } catch (err) {
      return res.status(502).json({ error: 'Could not verify Stripe session' });
    }
  }
  if (provider === 'sslcommerz') {
    if (!ssl.storeId) return res.status(501).json({ error: 'SSLCommerz is not configured' });
    if (!val_id) return res.status(400).json({ error: 'Missing val_id' });
    try {
      const validation = await validateSsl(val_id, tran_id || transaction_id, amount);
      const id = tran_id || transaction_id || validation?.tran_id;
      const record = getPending(id);
      if (validation && record) setPending(id, { ...record, paid: true, reference: val_id });
      return res.json({
        paid: Boolean(validation),
        plan: record?.plan || validation?.value_a,
        cycle: record?.cycle || validation?.value_b,
        email: record?.email || validation?.value_d || '',
        userId: record?.userId || '',
        reference: val_id,
        provider: 'sslcommerz',
      });
    } catch (err) {
      return res.status(502).json({ error: 'Could not verify SSLCommerz transaction' });
    }
  }
  res.status(400).json({ error: 'Unknown payment provider' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Unexpected server error' });
});

app.listen(PORT, () => {
  console.log(`FitPilot payments API listening on http://localhost:${PORT}`);
  console.log(`Frontend: ${FRONTEND_URL}`);
  console.log(`Stripe: ${stripe ? 'configured' : 'not configured'}`);
  console.log(`SSLCommerz: ${ssl.storeId ? `${ssl.sandbox ? 'sandbox' : 'live'} configured` : 'not configured'}`);
  console.log(`Gemini: ${geminiKey ? `configured (default ${geminiModel})` : 'not configured'}`);
});
