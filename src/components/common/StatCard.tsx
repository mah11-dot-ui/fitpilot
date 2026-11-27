import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  accent?: 'lime' | 'blue' | 'orange' | 'purple';
  trend?: string;
  sublabel?: string;
  className?: string;
}

const accents = {
  lime: 'bg-lime-400/10 text-lime-400',
  blue: 'bg-sky-400/10 text-sky-400',
  orange: 'bg-orange-400/10 text-orange-400',
  purple: 'bg-violet-400/10 text-violet-400',
};

export function StatCard({ label, value, unit, icon: Icon, accent = 'lime', trend, sublabel, className }: StatCardProps) {
  return (
    <div className={cn('card-surface card-hover p-4 sm:p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {value}<span className="ml-1 text-sm font-medium text-gray-400">{unit}</span>
          </p>
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', accents[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {(trend || sublabel) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && <span className="rounded-md bg-lime-400/10 px-1.5 py-0.5 font-semibold text-lime-400">{trend}</span>}
          {sublabel && <span className="text-gray-500">{sublabel}</span>}
        </div>
      )}
    </div>
  );
}
