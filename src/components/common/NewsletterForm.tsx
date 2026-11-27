import { useState } from 'react';
import { ArrowRight, Check, Mail, MailCheck } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { cn } from '@/lib/utils';

interface NewsletterFormProps { variant?: 'inline' | 'card'; className?: string }

export function NewsletterForm({ variant = 'inline', className }: NewsletterFormProps) {
  const { subscribeNewsletter, unsubscribeNewsletter, newsletterEmail } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const subscribed = newsletterEmail;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address');
      return;
    }
    setError('');
    setLoading(true);
    window.setTimeout(() => {
      subscribeNewsletter(email);
      setEmail('');
      setLoading(false);
    }, 600);
  };

  if (subscribed) {
    return (
      <div className={cn('rounded-xl border border-lime-400/20 bg-lime-400/5 p-4', className)}>
        <p className="flex items-center gap-2 text-sm font-semibold text-lime-300"><MailCheck className="h-4 w-4" /> You're subscribed!</p>
        <p className="mt-1 truncate text-xs text-gray-400">{subscribed}</p>
        <button onClick={unsubscribeNewsletter} className="mt-2 text-xs text-gray-500 underline hover:text-error">Unsubscribe</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={cn(variant === 'card' && 'card-surface p-5', className)} noValidate>
      <div className={cn('flex flex-col gap-2', variant === 'inline' && 'sm:flex-row')}>
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="you@example.com"
            aria-label="Email address"
            className={cn('input-dark pl-10', variant === 'inline' && '!bg-base-200/80')}
          />
        </div>
        <button type="submit" disabled={loading} className="btn-lime !py-3 !text-sm">
          {loading ? <LoadingSpinner size="sm" /> : <>Subscribe <ArrowRight className="h-4 w-4" /></>}
        </button>
      </div>
      {error ? <p className="mt-2 text-xs text-error">{error}</p> : (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-500"><Check className="h-3 w-3 text-lime-400" /> Weekly training tips. No spam, unsubscribe anytime.</p>
      )}
    </form>
  );
}
