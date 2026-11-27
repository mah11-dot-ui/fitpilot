import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Check, CreditCard, Landmark, Lock, RotateCcw, ShieldCheck, Sparkles,
} from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { FormInput } from '@/components/common/FormInput';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { planById, priceFor } from '@/data/plans';
import { useApp } from '@/store/AppContext';
import { createPaymentSession, getPaymentConfig, paymentsConfigured, type PaymentConfig, type PaymentProvider } from '@/lib/payments';
import { cn, todayKey } from '@/lib/utils';
import type { BillingCycle, PlanId } from '@/types';

interface CheckoutModalProps {
  planId: PlanId | null;
  initialCycle?: BillingCycle;
  onClose: () => void;
}

export function CheckoutModal({ planId, initialCycle = 'monthly', onClose }: CheckoutModalProps) {
  const { user, subscribe, addPendingEntitlement, isAuthenticated } = useApp();
  const navigate = useNavigate();
  const [cycle, setCycle] = useState<BillingCycle>(initialCycle);
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [provider, setProvider] = useState<PaymentProvider>('demo');
  const [config, setConfig] = useState<PaymentConfig | null>(null);
  const [form, setForm] = useState({ email: user?.email ?? '', name: user?.fullName ?? '', phone: '', address: '' });
  const [error, setError] = useState('');

  const plan = planId ? planById(planId) : null;
  const price = planId ? priceFor(planId, cycle) : 0;
  const isFree = planId === 'free';

  useEffect(() => {
    if (!planId) return;
    let active = true;
    void getPaymentConfig().then((value) => {
      if (!active || !value) return;
      setConfig(value);
      if (value.stripe) setProvider('stripe');
      else if (value.sslcommerz) setProvider('sslcommerz');
    });
    return () => { active = false; };
  }, [planId]);

  const available: Array<{ id: PaymentProvider; label: string; icon: typeof CreditCard; hint: string }> = [
    ...(config?.stripe ? [{ id: 'stripe' as const, label: 'Card', icon: CreditCard, hint: 'Stripe' }] : []),
    ...(config?.sslcommerz ? [{ id: 'sslcommerz' as const, label: 'Local payment', icon: Landmark, hint: `SSLCommerz · ${config.sslEnvironment}` }] : []),
    { id: 'demo', label: 'Demo checkout', icon: ShieldCheck, hint: paymentsConfigured ? 'No real charge' : 'Backend not configured' },
  ];

  const close = () => {
    if (step === 'processing') return;
    onClose();
    setStep('details');
    setError('');
  };

  const confirm = async () => {
    if (!planId) return;
    setError('');
    if (!isFree && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Enter a valid email address for your receipt');
      return;
    }
    if (provider === 'demo' || isFree) {
      setStep('processing');
      window.setTimeout(() => {
        if (user) subscribe(planId, cycle, user.email);
        else addPendingEntitlement(planId, cycle, form.email, 'demo');
      }, 1000);
      return;
    }
    setStep('processing');
    try {
      const session = await createPaymentSession(provider, {
        plan: planId, cycle, email: form.email.trim(), name: form.name.trim() || user?.fullName || 'FitPilot Member',
        phone: form.phone || undefined, address: form.address || undefined,
        userId: user?.id,
      });
      window.location.assign(session.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start checkout. Try the demo option instead.');
      setStep('details');
    }
  };

  if (!plan) return null;

  return (
    <Modal open={planId !== null} onClose={close} title={step === 'success' ? 'Subscription confirmed' : `Subscribe to ${plan.name}`} size="md">
      {step === 'success' ? (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-16 w-16 animate-pop items-center justify-center rounded-full bg-lime-400 text-base-100 shadow-glow"><Check className="h-8 w-8" /></div>
          <h3 className="mt-5 font-display text-2xl font-bold">Welcome to {plan.name}! 🎉</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-400">
            {isFree
              ? 'Your free plan is active. Everything in the Free tier is ready to use.'
              : `Your ${plan.name} plan is active${plan.trialDays ? ` with a ${plan.trialDays}-day free trial` : ''}. Your features are unlocked right away.`}
          </p>
          <div className="mx-auto mt-5 max-w-sm rounded-xl border border-lime-400/20 bg-lime-400/5 p-4 text-left text-sm">
            <div className="flex justify-between"><span className="text-gray-400">Plan</span><span className="font-semibold">{plan.name} · {cycle === 'yearly' ? 'Yearly' : 'Monthly'}</span></div>
            <div className="mt-2 flex justify-between"><span className="text-gray-400">Amount</span><span className="font-semibold text-lime-400">${price}{cycle === 'yearly' ? '/year' : '/month'}</span></div>
            <div className="mt-2 flex justify-between"><span className="text-gray-400">Payment</span><span className="font-medium capitalize">{provider === 'demo' ? 'Demo (no charge)' : provider}</span></div>
            <div className="mt-2 flex justify-between"><span className="text-gray-400">Started</span><span className="font-medium">{todayKey()}</span></div>
          </div>
          <button
            onClick={() => { close(); if (!isAuthenticated) navigate('/register'); else navigate('/app/settings#subscription'); }}
            className="btn-lime mt-6 w-full"
          >
            {isAuthenticated ? 'Manage subscription' : 'Create your account'} <ArrowRight className="h-4 w-4" />
          </button>
          {!isAuthenticated && <p className="mt-3 text-xs text-amber-400/80">Sign in with <strong>{form.email || 'the email you entered'}</strong> to attach this plan to your account. It will not be applied to anyone else.</p>}
          {provider === 'demo' && <p className="mt-3 text-xs text-gray-500">Demo checkout — no real payment was processed.</p>}
        </div>
      ) : step === 'processing' ? (
        <div className="flex flex-col items-center justify-center gap-4 py-16">
          <LoadingSpinner size="lg" />
          <p className="text-sm text-gray-400">{provider === 'demo' ? 'Activating your plan...' : 'Opening secure checkout...'}</p>
        </div>
      ) : (
        <div>
          <div className="mb-5 flex gap-2 rounded-xl bg-base-300/50 p-1">
            {(['monthly', 'yearly'] as const).map((c) => (
              <button key={c} onClick={() => setCycle(c)} className={cn('flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition', cycle === c ? 'bg-lime-400 text-base-100' : 'text-gray-400 hover:text-white')}>
                {c}{c === 'yearly' && <span className="ml-1.5 text-[10px] text-lime-400">Save 20%</span>}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-white/10 bg-base-300/40 p-4">
            <div className="flex items-center justify-between">
              <div><p className="font-display font-bold">{plan.name} plan</p><p className="text-xs text-gray-500">{plan.tagline}</p></div>
              <div className="text-right"><p className="font-display text-xl font-bold text-lime-400">${price}</p><p className="text-[11px] text-gray-500">{cycle === 'yearly' ? 'per year' : 'per month'}</p></div>
            </div>
            {plan.trialDays > 0 && <p className="mt-3 flex items-center gap-1.5 text-xs text-lime-300"><Sparkles className="h-3.5 w-3.5" /> {plan.trialDays}-day free trial included</p>}
          </div>

          {!isFree && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Payment method</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {available.map(({ id, label, icon: Icon, hint }) => (
                  <button key={id} onClick={() => { setProvider(id); setError(''); }} className={cn('rounded-xl border p-3 text-left transition', provider === id ? 'border-lime-400/60 bg-lime-400/10' : 'border-white/10 hover:border-white/25')}>
                    <Icon className={cn('h-4 w-4', provider === id ? 'text-lime-400' : 'text-gray-400')} />
                    <p className="mt-2 text-xs font-semibold">{label}</p>
                    <p className="mt-0.5 text-[10px] leading-tight text-gray-500">{hint}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 space-y-3">
            <FormInput label="Email for receipt" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} />
            <FormInput label={provider === 'sslcommerz' ? 'Full name' : 'Name (optional)'} placeholder="Alex Morgan" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
            {provider === 'sslcommerz' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <FormInput label="Phone" placeholder="01700000000" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} />
                <FormInput label="Address" placeholder="Dhaka" value={form.address} onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))} />
              </div>
            )}
            {provider === 'demo' && !isFree && (
              <p className="flex items-center gap-1.5 rounded-lg bg-amber-400/5 p-2.5 text-[11px] text-gray-400"><RotateCcw className="h-3.5 w-3.5 text-amber-400" /> No card is charged. Activating instantly for demo purposes.</p>
            )}
            <p className="flex items-center gap-1.5 rounded-lg bg-sky-400/5 p-2.5 text-[11px] text-gray-400">
              <Lock className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              {provider === 'demo'
                ? 'Demo mode — no payment data is sent anywhere.'
                : 'You will be redirected to the payment gateway. Card details are handled by the gateway, never by this app.'}
            </p>
            {error && <p className="text-xs text-error">{error}</p>}
          </div>

          <button onClick={confirm} className="btn-lime mt-5 w-full !py-3">
            {isFree ? 'Activate Free Plan' : provider === 'demo' ? `Activate ${plan.name} (Demo)` : `Continue to ${provider === 'stripe' ? 'Stripe' : 'SSLCommerz'}`}
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-gray-500"><ShieldCheck className="h-3.5 w-3.5" /> Cancel anytime from Settings → Subscription</p>
        </div>
      )}
    </Modal>
  );
}
