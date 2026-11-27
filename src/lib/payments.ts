import type { BillingCycle, PlanId } from '@/types';

const API = (import.meta.env.VITE_PAYMENT_API_URL || '').replace(/\/$/, '');

export type PaymentProvider = 'stripe' | 'sslcommerz' | 'demo';

export interface PaymentConfig {
  stripe: boolean;
  sslcommerz: boolean;
  sslEnvironment: 'sandbox' | 'live';
  frontendUrl: string;
}

export interface CheckoutPayload {
  plan: PlanId;
  cycle: BillingCycle;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  userId?: string;
}

export interface CheckoutSession { url: string; transactionId: string; sessionId?: string }

export interface VerificationResult {
  paid: boolean;
  plan?: PlanId;
  cycle?: BillingCycle;
  reference?: string;
  provider?: PaymentProvider;
  email?: string;
  userId?: string;
}

export const paymentsConfigured = Boolean(API);

export async function getPaymentConfig(): Promise<PaymentConfig | null> {
  if (!API) return null;
  try {
    const res = await fetch(`${API}/api/config`);
    if (!res.ok) return null;
    return (await res.json()) as PaymentConfig;
  } catch {
    return null;
  }
}

export async function createPaymentSession(provider: 'stripe' | 'sslcommerz', payload: CheckoutPayload): Promise<CheckoutSession> {
  if (!API) throw new Error('Payment backend is not configured');
  const endpoint = provider === 'stripe' ? 'stripe/create-session' : 'sslcommerz/create-session';
  const res = await fetch(`${API}/api/payments/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || `Could not start ${provider} checkout`);
  return data as CheckoutSession;
}

export async function verifyPayment(params: Record<string, string | null>): Promise<VerificationResult> {
  if (!API) throw new Error('Payment backend is not configured');
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (value) query.set(key, value); });
  const res = await fetch(`${API}/api/payments/verify?${query}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not verify your payment');
  return data as VerificationResult;
}
