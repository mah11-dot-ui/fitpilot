import { planRank } from '@/data/plans';
import type { AppState, PlanId } from '@/types';

export type FeatureKey =
  | 'planGenerator'
  | 'unlimitedRegen'
  | 'fullLibrary'
  | 'nutritionPlanner'
  | 'foodDiary'
  | 'advancedAnalytics'
  | 'coach'
  | 'calendar'
  | 'unlimitedCoach'
  | 'macroCoaching'
  | 'priorityGeneration'
  | 'progressPhotos'
  | 'customMeals'
  | 'earlyAccess';

/** Minimum plan required for each feature, derived from the pricing cards. */
export const featurePlan: Record<FeatureKey, PlanId> = {
  planGenerator: 'free',
  unlimitedRegen: 'pro',
  fullLibrary: 'pro',
  nutritionPlanner: 'pro',
  foodDiary: 'pro',
  advancedAnalytics: 'pro',
  coach: 'pro',
  calendar: 'pro',
  unlimitedCoach: 'elite',
  macroCoaching: 'elite',
  priorityGeneration: 'elite',
  progressPhotos: 'elite',
  customMeals: 'elite',
  earlyAccess: 'elite',
};

export const featureLabels: Record<FeatureKey, string> = {
  planGenerator: 'AI workout plan generator',
  unlimitedRegen: 'Unlimited plan regenerations',
  fullLibrary: 'Full exercise library (37+)',
  nutritionPlanner: 'AI nutrition planner',
  foodDiary: 'Food diary',
  advancedAnalytics: 'Advanced progress analytics',
  coach: 'AI fitness coach',
  calendar: 'Workout calendar & scheduling',
  unlimitedCoach: 'Unlimited AI coach conversations',
  macroCoaching: 'Personalized macro coaching',
  priorityGeneration: 'Priority plan generation',
  progressPhotos: 'Progress photo timeline',
  customMeals: 'Custom meal creation',
  earlyAccess: 'Early access to new features',
};

export function currentPlan(state: Pick<AppState, 'subscription'>): PlanId {
  return state.subscription && state.subscription.status !== 'canceled' ? state.subscription.plan : 'free';
}

export function canAccess(state: Pick<AppState, 'subscription'>, feature: FeatureKey): boolean {
  return planRank[currentPlan(state)] >= planRank[featurePlan[feature]];
}

export function requiredPlan(feature: FeatureKey): PlanId { return featurePlan[feature]; }

/** Free accounts are limited to a 3-day training split. */
export function maxWorkoutDays(state: Pick<AppState, 'subscription'>): number {
  return canAccess(state, 'unlimitedRegen') ? 7 : 3;
}

/** Free accounts see a 12-exercise starter library. */
export function libraryLimit(state: Pick<AppState, 'subscription'>): number {
  return canAccess(state, 'fullLibrary') ? Number.POSITIVE_INFINITY : 12;
}

/** Free accounts can review only the last 7 days of history. */
export function historyLimit(state: Pick<AppState, 'subscription'>): number {
  return canAccess(state, 'advancedAnalytics') ? Number.POSITIVE_INFINITY : 7;
}

export const FREE_REGENERATIONS_PER_MONTH = 2;
export const PRO_COACH_MESSAGES_PER_DAY = 10;

export function canRegenerate(state: AppState): boolean {
  if (canAccess(state, 'unlimitedRegen')) return true;
  const month = new Date().toISOString().slice(0, 7);
  return state.regenerationMonth !== month || state.regenerationCount < FREE_REGENERATIONS_PER_MONTH;
}

export function coachMessagesToday(state: AppState): number {
  const today = new Date().toISOString().slice(0, 10);
  return state.chatMessages.filter((m) => m.role === 'user' && m.timestamp.slice(0, 10) === today).length;
}

export function canSendCoachMessage(state: AppState): boolean {
  if (!canAccess(state, 'coach')) return false;
  if (canAccess(state, 'unlimitedCoach')) return true;
  return coachMessagesToday(state) < PRO_COACH_MESSAGES_PER_DAY;
}

export function tierFeatureList(): Array<{ feature: FeatureKey; free: boolean; pro: boolean; elite: boolean }> {
  return (Object.keys(featurePlan) as FeatureKey[]).map((feature) => ({
    feature,
    free: featurePlan[feature] === 'free',
    pro: planRank.pro >= planRank[featurePlan[feature]],
    elite: true,
  }));
}
