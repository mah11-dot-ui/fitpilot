import { Lock } from 'lucide-react';
import { featureLabels, requiredPlan, type FeatureKey } from '@/lib/access';
import { useUpgrade } from '@/store/UpgradeContext';
import { cn } from '@/lib/utils';

interface UpgradeGateProps {
  feature: FeatureKey;
  description?: string;
  compact?: boolean;
}

/** Shows locked content with an in-place upgrade prompt instead of a dead end. */
export function UpgradeGate({ feature, description, compact = false }: UpgradeGateProps) {
  const { requestUpgrade } = useUpgrade();
  const plan = requiredPlan(feature);
  const planName = plan === 'pro' ? 'Pro' : 'Elite';

  // The gate itself is rendered by pages after checking canAccess(); this component
  // is only used for the locked state.
  return (
    <div className={cn('rounded-2xl border border-lime-400/20 bg-gradient-to-br from-lime-400/[.06] to-base-200/60 text-center', compact ? 'p-5' : 'p-8')}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400"><Lock className="h-5 w-5" /></div>
      <h3 className="mt-4 font-display text-base font-bold sm:text-lg">{featureLabels[feature]} is {planName}</h3>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-gray-400 sm:text-sm">
        {description ?? `Upgrade to ${planName} to unlock ${featureLabels[feature].toLowerCase()} and get more out of your training.`}
      </p>
      <button onClick={() => requestUpgrade(plan)} className="btn-lime mt-5 !py-2.5 !text-xs sm:!text-sm">Unlock with {planName}</button>
    </div>
  );
}
