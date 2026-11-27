import { cn } from '@/lib/utils';

export function LoadingSpinner({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' };
  return (
    <span className={cn('inline-block animate-spin rounded-full border-2 border-current border-t-transparent', sizes[size], className)} role="status" aria-label="Loading" />
  );
}

export function PageLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-lime-400">
      <LoadingSpinner size="lg" />
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}
