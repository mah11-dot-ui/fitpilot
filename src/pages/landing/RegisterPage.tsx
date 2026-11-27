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
  Eye,
  EyeOff,
  Lock,
  Mail,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Zap,
} from 'lucide-react';
import { FormInput } from '@/components/common/FormInput';
import { Modal } from '@/components/common/Modal';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Logo } from '@/components/layout/Logo';
import { useApp } from '@/store/AppContext';
import { cn } from '@/lib/utils';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-z]/i, 'Password must contain at least one letter')
    .regex(/\d/, 'Password must contain at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  terms: z.boolean().refine((accepted) => accepted, { message: 'You must accept the terms to continue' }),
}).refine((values) => values.password === values.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterValues = z.infer<typeof registerSchema>;

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Strong', 'Excellent'];
const STRENGTH_COLORS = ['bg-error', 'bg-orange-400', 'bg-warning', 'bg-lime-400', 'bg-success'];

function passwordStrength(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
}

export function RegisterPage() {
  const { register: registerUser, googleLogin, isAuthenticated, user } = useApp();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [redirectTarget, setRedirectTarget] = useState<'auto' | 'onboarding' | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: false,
    },
  });

  const passwordValue = watch('password') ?? '';
  const termsAccepted = watch('terms');
  const strength = passwordStrength(passwordValue);

  useEffect(() => {
    if (!redirectTarget || !isAuthenticated || !user) return;
    if (redirectTarget === 'onboarding') navigate('/onboarding', { replace: true });
    else navigate(user.onboardingComplete ? '/app' : '/onboarding', { replace: true });
  }, [redirectTarget, isAuthenticated, user, navigate]);

  const onSubmit = async (values: RegisterValues) => {
    setFormError('');
    try {
      await registerUser(values.fullName, values.email, values.password);
      setRedirectTarget('onboarding');
      toast.success('Account created! Let’s personalize your plan.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create your account. Please try again.';
      setFormError(message);
      toast.error(message);
    }
  };

  const handleGoogle = async () => {
    setFormError('');
    try {
      await googleLogin();
      setRedirectTarget('auto');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google sign-up failed. Please try again.';
      setFormError(message);
      toast.error(message);
    }
  };

  const acceptTerms = () => {
    setValue('terms', true, { shouldValidate: true, shouldDirty: true });
    setTermsOpen(false);
    toast.success('Terms accepted — you’re good to go.');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-base-100 text-base-content">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" aria-hidden="true" />
      <div className="relative grid min-h-screen lg:grid-cols-2">
        {/* Branded left panel */}
        <aside className="relative hidden min-h-screen flex-col overflow-hidden bg-base-200 lg:flex">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80"
            alt="Athlete training with weights"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-base-100/95 via-base-100/85 to-emerald-950/70" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-transparent to-transparent" aria-hidden="true" />

          <div className="relative z-10 flex h-full flex-col justify-between p-9 xl:p-14">
            <Logo to="/" />

            <div className="max-w-lg">
              <span className="chip mb-5 border-lime-400/30 bg-lime-400/10 !px-4 !py-1.5 text-lime-300">
                <Sparkles className="h-3.5 w-3.5" /> Your fitness journey, simplified
              </span>
              <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl xl:text-6xl">
                Build the plan. <span className="gradient-text">Become the plan.</span>
              </h1>
              <p className="muted mt-5 max-w-md text-[15px] leading-relaxed">
                Answer a few questions and get a training and nutrition plan designed around your body, your goals and the time you actually have.
              </p>

              <ul className="mt-8 space-y-3.5">
                <li className="flex items-center gap-3 text-sm text-gray-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400"><Zap className="h-4 w-4" /></span>
                  Free, instant AI-generated workout plans
                </li>
                <li className="flex items-center gap-3 text-sm text-gray-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400"><Check className="h-4 w-4" /></span>
                  Meal plans tuned to your calorie targets
                </li>
                <li className="flex items-center gap-3 text-sm text-gray-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/15 text-lime-400"><ShieldCheck className="h-4 w-4" /></span>
                  No credit card required to get started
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
                  “The onboarding took two minutes and the plan felt like it was written just for me. I've never been more consistent.”
                </p>
                <p className="mt-3 text-xs font-semibold text-gray-400">— James T., training 5 days a week</p>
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
            <div className="mb-7 animate-fade-in">
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Create your account</h2>
              <p className="muted mt-2">Start building a stronger you — it takes less than a minute.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 animate-slide-up" noValidate>
              {formError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-error/30 bg-error/10 p-3 text-sm text-error">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <FormInput
                id="fullName"
                label="Full name"
                type="text"
                autoComplete="name"
                placeholder="Alex Morgan"
                icon={<User className="h-4 w-4" />}
                error={errors.fullName?.message}
                {...register('fullName')}
              />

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
                <FormInput
                  id="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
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
                {passwordValue && (
                  <div className="mt-2.5" aria-live="polite">
                    <div className="flex gap-1.5">
                      {[0, 1, 2, 3].map((index) => (
                        <span
                          key={index}
                          className={cn('h-1.5 flex-1 rounded-full transition-colors', index < strength ? STRENGTH_COLORS[strength] : 'bg-white/10')}
                        />
                      ))}
                    </div>
                    <p className={cn('mt-1.5 text-xs', strength <= 1 ? 'text-error' : strength === 2 ? 'text-warning' : 'text-success')}>
                      Password strength: {STRENGTH_LABELS[strength]}
                    </p>
                  </div>
                )}
              </div>

              <FormInput
                id="confirmPassword"
                label="Confirm password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                icon={<Lock className="h-4 w-4" />}
                error={errors.confirmPassword?.message}
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowConfirm((visible) => !visible)}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-lime-400"
                    aria-label={showConfirm ? 'Hide confirmation' : 'Show confirmation'}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register('confirmPassword')}
              />

              <div>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-300">
                  <input type="checkbox" className="checkbox checkbox-primary checkbox-sm mt-0.5" {...register('terms')} />
                  <span>
                    I agree to the{' '}
                    <button type="button" onClick={() => setTermsOpen(true)} className="font-semibold text-lime-400 hover:text-lime-300 hover:underline">
                      Terms of Service
                    </button>{' '}
                    and{' '}
                    <button type="button" onClick={() => setTermsOpen(true)} className="font-semibold text-lime-400 hover:text-lime-300 hover:underline">
                      Privacy Policy
                    </button>
                  </span>
                </label>
                {errors.terms && <p className="mt-1.5 text-xs text-error">{errors.terms.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-lime w-full !py-3">
                {isSubmitting ? (
                  <><LoadingSpinner size="sm" /> Creating account...</>
                ) : (
                  <>Create account <ArrowRight className="h-4 w-4" /></>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-white/10" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-gray-500">or sign up with</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <button type="button" onClick={handleGoogle} disabled={isSubmitting} className="btn-outline-lime w-full !py-3">
              <Chrome className="h-4 w-4" /> Continue with Google
            </button>

            <p className="mt-7 text-center text-sm text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-lime-400 transition hover:text-lime-300 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </main>
      </div>

      <Modal open={termsOpen} onClose={() => setTermsOpen(false)} title="Terms & Privacy" size="md">
        <div className="space-y-4 text-sm leading-relaxed text-gray-300">
          <div>
            <h4 className="mb-1 font-semibold text-base-content">Your data stays yours</h4>
            <p className="muted">FitPilot AI stores your profile, plans and progress locally in your browser. We do not sell your personal data or share it with third parties for advertising.</p>
          </div>
          <div>
            <h4 className="mb-1 font-semibold text-base-content">Health disclaimer</h4>
            <p className="muted">Plans are generated for general fitness guidance and are not medical advice. Consult a healthcare professional before starting a new exercise or nutrition program.</p>
          </div>
          <div>
            <h4 className="mb-1 font-semibold text-base-content">Using the service</h4>
            <p className="muted">Use FitPilot AI responsibly, keep your account credentials secure, and avoid uploading content you do not have rights to.</p>
          </div>
          {termsAccepted && (
            <p className="flex items-center gap-2 text-xs text-success"><Check className="h-4 w-4" /> You have already accepted the terms.</p>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={acceptTerms} className="btn-lime flex-1">Accept & continue</button>
            <button type="button" onClick={() => setTermsOpen(false)} className="btn-outline-lime flex-1">Close</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
