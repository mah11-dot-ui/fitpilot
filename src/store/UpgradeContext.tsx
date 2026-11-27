import { createContext, useContext, useState, type ReactNode } from 'react';
import { CheckoutModal } from '@/components/subscription/CheckoutModal';
import type { PlanId } from '@/types';

interface UpgradeContextValue {
  requestUpgrade: (plan: PlanId) => void;
}

const UpgradeContext = createContext<UpgradeContextValue | null>(null);

export function UpgradeProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<PlanId | null>(null);
  return (
    <UpgradeContext.Provider value={{ requestUpgrade: setPlan }}>
      {children}
      <CheckoutModal planId={plan} initialCycle="monthly" onClose={() => setPlan(null)} />
    </UpgradeContext.Provider>
  );
}

export function useUpgrade() {
  const ctx = useContext(UpgradeContext);
  if (!ctx) throw new Error('useUpgrade must be used within UpgradeProvider');
  return ctx;
}
