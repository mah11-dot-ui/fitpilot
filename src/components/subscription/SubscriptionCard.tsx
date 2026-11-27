import { useState } from 'react';
import { BadgeCheck, CalendarClock, Check, Crown, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { plans, planById, priceFor, planRank } from '@/data/plans';
import { featureLabels, tierFeatureList } from '@/lib/access';
import { useApp } from '@/store/AppContext';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { NewsletterForm } from '@/components/common/NewsletterForm';
import { cn, prettyDate } from '@/lib/utils';
import type { BillingCycle, PlanId } from '@/types';

export function SubscriptionCard() {
  const { state, subscribe, cancelSubscription } = useApp();
  const [cycle, setCycle] = useState<BillingCycle>(state.subscription?.cycle ?? 'monthly');
  const [cancelOpen, setCancelOpen] = useState(false);

  const current = state.subscription;
  const active = current && current.status !== 'canceled';
  const currentPlanId: PlanId = current ? current.plan : 'free';
  const currentPlan = planById(currentPlanId);

  return (
    <div id="subscription" className="scroll-mt-24 space-y-5">
      <div className="rounded-2xl border border-lime-400/20 bg-gradient-to-br from-lime-400/10 via-base-200/70 to-base-200/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400">
                {currentPlanId === 'elite' ? <Crown className="h-5 w-5" /> : currentPlanId === 'pro' ? <Zap className="h-5 w-5" /> : <BadgeCheck className="h-5 w-5" />}
              </span>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Current plan</p>
                <h3 className="font-display text-xl font-bold">{currentPlan.name}</h3>
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-400">{currentPlan.tagline}</p>
            {current?.accountEmail && <p className="mt-1 text-[11px] text-gray-500">Linked to {current.accountEmail}</p>}
          </div>
          <div className="text-right">
            <span className={cn('chip', active ? 'border-lime-400/40 text-lime-300' : current?.status === 'canceled' ? 'border-orange-400/40 text-orange-300' : 'text-gray-400')}>
              {current?.status === 'canceled' ? 'Canceled' : current?.status === 'trialing' ? 'Free trial' : active ? 'Active' : 'Free tier'}
            </span>
            <p className="mt-2 font-display text-2xl font-bold">${priceFor(currentPlanId, current?.cycle ?? cycle)}<span className="text-xs font-normal text-gray-500">/{current?.cycle === 'yearly' || (!current && cycle === 'yearly') ? 'yr' : 'mo'}</span></p>
          </div>
        </div>

        {current && (
          <div className="mt-5 grid gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-3">
            <div><p className="text-gray-500">Started</p><p className="mt-1 font-medium">{prettyDate(current.startedAt.slice(0, 10))}</p></div>
            <div><p className="text-gray-500">{current.status === 'trialing' ? 'Trial ends' : 'Next renewal'}</p><p className="mt-1 font-medium">{prettyDate((current.status === 'trialing' ? current.trialEndsAt : current.renewsAt)?.slice(0, 10) ?? current.startedAt.slice(0, 10))}</p></div>
            <div><p className="text-gray-500">Billing</p><p className="mt-1 font-medium capitalize">{current.cycle}</p></div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {current?.status === 'canceled' ? (
            <button onClick={() => subscribe(current.plan, current.cycle)} className="btn-lime !py-2.5 !text-xs"><RotateCcw className="h-3.5 w-3.5" /> Resume {currentPlan.name}</button>
          ) : active && currentPlanId !== 'free' ? (
            <button onClick={() => setCancelOpen(true)} className="rounded-xl border border-error/30 px-4 py-2.5 text-xs font-semibold text-error transition hover:bg-error/10">Cancel subscription</button>
          ) : null}
          {currentPlanId === 'free' && <span className="flex items-center gap-1.5 text-xs text-gray-400"><Sparkles className="h-3.5 w-3.5 text-lime-400" /> Pick a plan below to unlock more features.</span>}
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h4 className="font-display text-base font-bold">Choose your plan</h4>
          <div className="flex rounded-lg border border-white/10 p-0.5">
            {(['monthly', 'yearly'] as const).map((c) => (
              <button key={c} onClick={() => setCycle(c)} className={cn('rounded-md px-3 py-1.5 text-[11px] font-semibold capitalize transition', cycle === c ? 'bg-lime-400 text-base-100' : 'text-gray-400 hover:text-white')}>{c}</button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlanId && current?.status !== 'canceled' && current?.cycle === cycle;
            const downgrade = planRank[plan.id] < planRank[currentPlanId];
            return (
              <div key={plan.id} className={cn('rounded-xl border p-4', plan.recommended ? 'border-lime-400/30 bg-lime-400/[.04]' : 'border-white/10 bg-base-200/50')}>
                <div className="flex items-center justify-between">
                  <p className="font-display font-bold">{plan.name}</p>
                  {plan.recommended && <span className="chip !border-lime-400/30 !py-0.5 !text-[10px] !text-lime-400">Popular</span>}
                </div>
                <p className="mt-1 font-display text-2xl font-extrabold">${priceFor(plan.id, cycle)}<span className="text-xs font-normal text-gray-500">/{cycle === 'yearly' ? 'yr' : 'mo'}</span></p>
                <ul className="mt-3 space-y-1.5">
                  {plan.features.slice(0, 4).map((f) => <li key={f} className="flex items-start gap-1.5 text-[11px] text-gray-400"><Check className="mt-0.5 h-3 w-3 shrink-0 text-lime-400" />{f}</li>)}
                </ul>
                <button
                  onClick={() => subscribe(plan.id, cycle)}
                  disabled={isCurrent}
                  className={cn('mt-4 w-full !py-2 !text-xs', isCurrent ? 'btn-outline-lime !opacity-60' : plan.recommended ? 'btn-lime' : 'btn-outline-lime')}
                >
                  {isCurrent ? 'Current plan' : downgrade ? `Switch to ${plan.name}` : `Upgrade to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2"><CalendarClock className="h-4 w-4 text-lime-400" /><h4 className="font-display text-base font-bold">What's included by plan</h4></div>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="bg-base-300/60 text-gray-400">
              <tr><th className="px-4 py-3 font-semibold">Feature</th><th className="px-4 py-3 text-center font-semibold">Free</th><th className="px-4 py-3 text-center font-semibold">Pro</th><th className="px-4 py-3 text-center font-semibold">Elite</th></tr>
            </thead>
            <tbody>
              {tierFeatureList().map(({ feature, free, pro, elite }) => (
                <tr key={feature} className="border-t border-white/5">
                  <td className="px-4 py-2.5 text-gray-300">{featureLabels[feature]}</td>
                  {[free, pro, elite].map((included, i) => (
                    <td key={i} className="px-4 py-2.5 text-center">
                      {included ? <Check className="mx-auto h-3.5 w-3.5 text-lime-400" /> : <span className="text-gray-600">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] text-gray-500">Free: 3-day splits, 12 exercises, 7-day history and 2 regenerations/month. Pro: unlimited regenerations, full library, nutrition, coach, analytics and calendar. Elite: unlimited coach, macro coaching, priority generation, photo timeline and custom meals.</p>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2"><CalendarClock className="h-4 w-4 text-lime-400" /><h4 className="font-display text-base font-bold">Newsletter</h4></div>
        <NewsletterForm variant="card" />
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={cancelSubscription}
        title="Cancel your subscription?"
        message="Your plan will be marked as canceled and premium features will be disabled. You can resume at any time."
        confirmLabel="Cancel subscription"
      />
    </div>
  );
}
