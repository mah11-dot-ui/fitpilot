import type { BillingCycle, PlanId, Subscription } from '@/types';

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  monthly: number;
  yearly: number;
  trialDays: number;
  recommended?: boolean;
  features: string[];
}

export const plans: PlanDefinition[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Everything you need to get moving.',
    monthly: 0,
    yearly: 0,
    trialDays: 0,
    features: [
      'AI workout plan generator',
      '3-day training split',
      'Basic exercise library',
      'Water & calorie tracking',
      '7-day activity history',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'The complete fitness toolkit.',
    monthly: 12,
    yearly: 115,
    trialDays: 14,
    recommended: true,
    features: [
      'Everything in Free',
      'Unlimited plan regenerations',
      'Full exercise library (37+)',
      'AI nutrition planner & food diary',
      'Advanced progress analytics',
      'AI fitness coach (24/7)',
      'Workout calendar & scheduling',
    ],
  },
  {
    id: 'elite',
    name: 'Elite',
    tagline: 'Maximum results, maximum support.',
    monthly: 24,
    yearly: 230,
    trialDays: 14,
    features: [
      'Everything in Pro',
      'Unlimited AI coach conversations',
      'Personalized macro coaching',
      'Priority plan generation',
      'Progress photo timeline',
      'Custom meal creation',
      'Early access to new features',
    ],
  },
];

export const planById = (id: PlanId) => plans.find((p) => p.id === id) ?? plans[0];
export const priceFor = (id: PlanId, cycle: BillingCycle) => (cycle === 'yearly' ? planById(id).yearly : planById(id).monthly);

export const planRank: Record<PlanId, number> = { free: 0, pro: 1, elite: 2 };
export const hasPlan = (current: Subscription | null, required: PlanId) =>
  Boolean(current && current.status !== 'canceled' && planRank[current.plan] >= planRank[required]);

export function createSubscription(id: PlanId, cycle: BillingCycle): Subscription {
  const plan = planById(id);
  const now = new Date();
  const trialDays = plan.trialDays;
  const renewsAt = new Date(now);
  renewsAt.setMonth(renewsAt.getMonth() + (cycle === 'yearly' ? 12 : 1));
  const trialEndsAt = new Date(now);
  trialEndsAt.setDate(trialEndsAt.getDate() + trialDays);
  return {
    plan: id,
    cycle,
    status: trialDays > 0 ? 'trialing' : 'active',
    startedAt: now.toISOString(),
    renewsAt: renewsAt.toISOString(),
    trialEndsAt: trialDays > 0 ? trialEndsAt.toISOString() : undefined,
    amount: priceFor(id, cycle),
  };
}
