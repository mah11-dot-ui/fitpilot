import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ProgressCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  progress?: number;
  color?: string;
  className?: string;
}

export function ProgressCard({ title, value, subtitle, icon, progress, color = '#A3E635', className }: ProgressCardProps) {
  return (
    <div className={cn('card-surface p-4', className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-gray-400">{title}</p>
          <p className="mt-1.5 font-display text-xl font-bold">{value}</p>
          {subtitle && <p className="mt-0.5 text-[11px] text-gray-500">{subtitle}</p>}
        </div>
        {icon && <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400">{icon}</div>}
      </div>
      {progress !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(Math.max(progress, 0), 100)}%`, background: color }} />
        </div>
      )}
    </div>
  );
}
