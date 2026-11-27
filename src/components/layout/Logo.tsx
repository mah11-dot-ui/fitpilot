import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Logo({ to = '/', compact = false, className }: { to?: string; compact?: boolean; className?: string }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2.5', className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime-400 text-base-100 shadow-glow">
        <svg viewBox="0 0 64 64" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <path d="M18 44V20h6l16 15V20h6v24h-6L24 29v15z" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-extrabold tracking-tight">
          FitPilot<span className="text-lime-400"> AI</span>
        </span>
      )}
    </Link>
  );
}
