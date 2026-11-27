import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldAlert, UserRoundCheck, XCircle } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { verifyPayment } from '@/lib/payments';
import { useApp } from '@/store/AppContext';
import { planById } from '@/data/plans';
import type { BillingCycle, PlanId } from '@/types';

type Status = 'verifying' | 'success' | 'claim' | 'failed';

export function PaymentReturnPage() {
  const [params] = useSearchParams();
  const { user, subscribe, addPendingEntitlement } = useApp();
  const [status, setStatus] = useState<Status>('verifying');
  const [message, setMessage] = useState('Verifying your payment with the gateway...');
  const [claimEmail, setClaimEmail] = useState('');
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;
    const values = Object.fromEntries(params.entries());
    if (values.status && values.status !== 'VALID' && values.status !== 'SUCCESS') {
      setStatus('failed');
      setMessage('The payment was not completed. No changes were made to any plan.');
      return;
    }
    void verifyPayment(values)
      .then((result) => {
        if (!result.paid || !result.plan) {
          setStatus('failed');
          setMessage(result.paid ? 'We could not determine which plan was purchased. Please contact support.' : 'Payment could not be verified. Contact support if you were charged.');
          return;
        }
        const plan = result.plan as PlanId;
        const cycle = (result.cycle as BillingCycle) || 'monthly';
        const paidEmail = (result.email || values.email || '').trim().toLowerCase();
        const isOwner = Boolean(
          user && (
            (result.userId && result.userId === user.id) ||
            (paidEmail && paidEmail === user.email.trim().toLowerCase())
          ),
        );

        if (isOwner) {
          subscribe(plan, cycle, user!.email);
          setStatus('success');
          setMessage(`${planById(plan).name} is now active on ${user!.email}.`);
          return;
        }

        // Never apply a payment to a different signed-in account.
        if (paidEmail) {
          addPendingEntitlement(plan, cycle, paidEmail, result.reference);
          setClaimEmail(paidEmail);
        }
        setStatus('claim');
        setMessage(
          user
            ? `This payment belongs to ${paidEmail || 'another account'}. It has not been applied to ${user.email}. Sign in with the purchaser's email to claim it.`
            : `Your payment is saved for ${paidEmail || 'the purchaser'}. Sign in or create an account with that email to activate it.`,
        );
      })
      .catch((err: Error) => {
        setStatus('failed');
        setMessage(err.message || 'Verification failed.');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-100 px-4">
      <div className="w-full max-w-lg card-surface p-8 text-center">
        <Logo className="mx-auto" />
        <div className="mt-8">
          {status === 'verifying' && (
            <>
              <LoadingSpinner size="lg" className="mx-auto text-lime-400" />
              <h1 className="mt-5 font-display text-2xl font-bold">Confirming your payment</h1>
              <p className="mt-2 text-sm text-gray-400">{message}</p>
            </>
          )}
          {status === 'success' && (
            <>
              <CheckCircle2 className="mx-auto h-16 w-16 animate-pop text-lime-400" />
              <h1 className="mt-5 font-display text-2xl font-bold">Payment successful 🎉</h1>
              <p className="mt-2 text-sm text-gray-400">{message}</p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link to="/app/settings#subscription" className="btn-lime">View subscription <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/app" className="btn-outline-lime">Go to dashboard</Link>
              </div>
            </>
          )}
          {status === 'claim' && (
            <>
              <UserRoundCheck className="mx-auto h-16 w-16 text-sky-400" />
              <h1 className="mt-5 font-display text-2xl font-bold">Activate on the right account</h1>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">{message}</p>
              {claimEmail && <p className="mt-3 rounded-xl bg-base-300/50 p-3 text-sm font-medium">{claimEmail}</p>}
              {user && (
                <button onClick={() => { localStorage.removeItem('fitpilot_session_v1'); window.location.assign('/login'); }} className="btn-outline-lime mt-5">
                  Sign in with another account
                </button>
              )}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link to="/login" className="btn-lime">Sign in</Link>
                <Link to="/register" className="btn-outline-lime">Create account</Link>
              </div>
            </>
          )}
          {status === 'failed' && (
            <>
              {message.includes('charged') ? <ShieldAlert className="mx-auto h-16 w-16 text-amber-400" /> : <XCircle className="mx-auto h-16 w-16 text-error" />}
              <h1 className="mt-5 font-display text-2xl font-bold">Payment not confirmed</h1>
              <p className="mt-2 text-sm text-gray-400">{message}</p>
              <Link to="/" className="btn-outline-lime mt-6">Back to website</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function PaymentCancelPage() {
  const { state } = useApp();
  return (
    <div className="flex min-h-screen items-center justify-center bg-base-100 px-4">
      <div className="w-full max-w-lg card-surface p-8 text-center">
        <Logo className="mx-auto" />
        <XCircle className="mx-auto mt-8 h-14 w-14 text-gray-400" />
        <h1 className="mt-5 font-display text-2xl font-bold">Checkout canceled</h1>
        <p className="mt-2 text-sm text-gray-400">No payment was made and no plan was changed. You can try again whenever you're ready.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to="/#pricing" className="btn-lime">Back to pricing</Link>
          <Link to={state.user ? '/app' : '/'} className="btn-outline-lime">Continue</Link>
        </div>
      </div>
    </div>
  );
}
