import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Check,
  Chrome,
  CircleAlert,
  CircleCheck,
  Dumbbell,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { FormInput } from '@/components/common/FormInput';
import { Modal } from '@/components/common/Modal';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Logo } from '@/components/layout/Logo';
import { useApp } from '@/store/AppContext';

const REMEMBER_KEY = 'fitpilot_remember_email';
const DEMO_EMAIL = 'demo@fitpilot.ai';
const DEMO_PASSWORD = 'demo1234';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, googleLogin, isAuthenticated, user } = useApp();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [formError, setFormError] = useState('');
  const [redirectReady, setRedirectReady] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: localStorage.getItem(REMEMBER_KEY) ?? '',
      password: '',
      remember: Boolean(localStorage.getItem(REMEMBER_KEY)),
    },
  });

  const emailValue = watch('email');

  // The store updates asynchronously, so navigate once the authenticated user is available.
  useEffect(() => {
    if (redirectReady && isAuthenticated && user) {
      navigate(user.onboardingComplete ? '/app' : '/onboarding', { replace: true });
    }
  }, [redirectReady, isAuthenticated, user, navigate]);

  const onSubmit = async (values: LoginValues) => {
    setFormError('');
    try {
      await login(values.email, values.password);
      if (values.remember) localStorage.setItem(REMEMBER_KEY, values.email.trim());
      else localStorage.removeItem(REMEMBER_KEY);
      setRedirectReady(true);
      toast.success('Welcome back!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to sign in. Please try again.';
      setFormError(message);
      toast.error(message);
    }
  };

  const handleGoogle = async () => {
    setFormError('');
    try {
      await googleLogin();
      setRedirectReady(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google sign-in failed. Please try again.';
      setFormError(message);
      toast.error(message);
    }
  };

  const fillDemo = () => {
    setValue('email', DEMO_EMAIL, { shouldValidate: true });
    setValue('password', DEMO_PASSWORD, { shouldValidate: true });
    setValue('remember', true, { shouldValidate: true });
    setFormError('');
    toast.success('Demo credentials filled — press Sign in to explore.');
  };

  const closeForgot = () => {
    setForgotOpen(false);
    setResetSent(false);
  };

  const sendReset = () => {
    setResetSent(true);
    toast.success('Password reset instructions sent to your email.');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-base-100 text-base-content">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" aria-hidden="true" />
      <div className="relative grid min-h-screen lg:grid-cols-2">
        {/* Branded left panel */}
        <aside className="relative hidden min-h-screen flex-col overflow-hidden bg-base-200 lg:flex">
          <img
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=80"
            alt="Athlete training in a gym"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-base-100/95 via-base-100/85 to-emerald-950/70" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-transparent to-transparent" aria-hidden="true" />

          <div className="relative z-10 flex h-full flex-col justify-between p-9 xl:p-14">
            <Logo to="/" />

            <div className="max-w-lg">
              <span className="chip mb-5 border-lime-400/30 bg-lime-400/10 !px-4 !py-1.5 text-lime-300">
                <Sparkles className="h-3.5 w-3.5" /> AI-powered fitness coaching
              </span>
              <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl xl:text-6xl">
                Your strongest self <span className="gradient-text">starts here.</span>
              </h1>
              <p className="muted mt-5 max-w-md text-[15px] leading-relaxed">
                Smart workouts, adaptive meal plans and daily guidance — all built around your goals, your schedule and your body.
              </p>

              <ul className="mt-8 space-y-3.5">
                <li className="flex items-center gap-3 text-sm text-gray-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400"><Check className="h-4 w-4" /></span>
                  Personalized plans generated in seconds
                </li>
                <li className="flex items-center gap-3 text-sm text-gray-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400"><Dumbbell className="h-4 w-4" /></span>
                  Track every rep, meal and milestone
                </li>
                <li className="flex items-center gap-3 text-sm text-gray-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400"><ShieldCheck className="h-4 w-4" /></span>
                  Your progress stays private on your device
                </li>
              </ul>
            </div>

            <div className="max-w-lg">
              <div className="rounded-2xl border border-white/10 bg-black/35 p-5 backdrop-blur-md">
                <div className="flex gap-1 text-lime-400">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-3 flex gap-2 text-sm italic leading-relaxed text-gray-200">
                  <Quote className="mt-0.5 h-4 w-4 shrink-0 text-lime-400/70" />
                  “I used to guess my way through the gym. FitPilot gave me a real plan — and I finally stuck with it.”
                </p>
                <p className="mt-3 text-xs font-semibold text-gray-400">— Sarah M., reached her goal in 4 months</p>
              </div>
              <p className="mt-6 text-xs text-gray-500">© 2026 FitPilot AI. Train smarter, every day.</p>
            </div>
          </div>
        </aside>

        {/* Form panel */}
        <main className="relative flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-14 xl:px-20">
          <div className="lg:hidden">
            <Logo to="/" />
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            <div className="mb-8 animate-fade-in">
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome back</h2>
              <p className="muted mt-2">Sign in to pick up right where you left off.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 animate-slide-up" noValidate>
              {formError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-error/30 bg-error/10 p-3 text-sm text-error">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <FormInput
                id="email"
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                icon={<Mail className="h-4 w-4" />}
                error={errors.email?.message}
                {...register('email')}
              />

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <label className="label-dark !mb-0" htmlFor="password">Password</label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-xs font-semibold text-lime-400 transition hover:text-lime-300 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <FormInput
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  icon={<Lock className="h-4 w-4" />}
                  error={errors.password?.message}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-lime-400"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                  {...register('password')}
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-300">
                <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" {...register('remember')} />
                Remember me on this device
              </label>

              <button type="submit" disabled={isSubmitting} className="btn-lime w-full !py-3">
                {isSubmitting ? (
                  <><LoadingSpinner size="sm" /> Signing in...</>
                ) : (
                  <>Sign in <ArrowRight className="h-4 w-4" /></>
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-3">
              <span className="h-px flex-1 bg-white/10" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-gray-500">or continue with</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <button type="button" onClick={handleGoogle} disabled={isSubmitting} className="btn-outline-lime w-full !py-3">
              <Chrome className="h-4 w-4" /> Continue with Google
            </button>

            <div className="mt-7 rounded-xl border border-lime-400/20 bg-lime-400/5 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400">
                  <UserCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-100">Just looking around?</p>
                  <p className="muted mt-0.5 text-xs">Try the demo account to explore every feature instantly.</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-base-300/60 px-3 py-2.5">
                <code className="truncate text-xs text-gray-300">{DEMO_EMAIL} / {DEMO_PASSWORD}</code>
                <button type="button" onClick={fillDemo} className="shrink-0 text-xs font-bold text-lime-400 transition hover:text-lime-300 hover:underline">
                  Use demo account
                </button>
              </div>
            </div>

            <p className="mt-7 text-center text-sm text-gray-400">
              New to FitPilot AI?{' '}
              <Link to="/register" className="font-semibold text-lime-400 transition hover:text-lime-300 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </main>
      </div>

      <Modal open={forgotOpen} onClose={closeForgot} title="Reset your password" size="sm">
        {resetSent ? (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-lime-400/15 text-lime-400">
              <CircleCheck className="h-6 w-6" />
            </div>
            <h4 className="mt-4 font-display text-lg font-bold">Check your inbox</h4>
            <p className="muted mx-auto mt-2 max-w-sm leading-relaxed">
              We sent password reset instructions to <strong className="font-semibold text-base-content">{emailValue || DEMO_EMAIL}</strong>. Follow the link to set a new password.
            </p>
            <button type="button" onClick={closeForgot} className="btn-lime mt-6 w-full">Back to sign in</button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="muted leading-relaxed">Enter your email and we'll send you a secure link to reset your password.</p>
            <div className="rounded-xl border border-white/10 bg-base-300/50 px-4 py-3 text-sm text-gray-200">
              {emailValue || DEMO_EMAIL}
            </div>
            <button type="button" onClick={sendReset} className="btn-lime w-full">
              <Send className="h-4 w-4" /> Send reset instructions
            </button>
            <button type="button" onClick={closeForgot} className="btn-outline-lime w-full">Cancel</button>
          </div>
        )}
      </Modal>
    </div>
  );
}
