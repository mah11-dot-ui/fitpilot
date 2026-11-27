import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PlanId } from '@/types';
import {
  ArrowRight, Activity, Apple, Award, BarChart3, BrainCircuit, CalendarCheck2,
  Check, ChevronRight, Dumbbell, Flame, HeartPulse, Leaf, Play, ShieldCheck,
  Sparkles, Star, Target, Timer, TrendingUp, Utensils, Zap,
} from 'lucide-react';
import { LandingNavbar } from '@/components/layout/LandingNavbar';
import { Footer } from '@/components/layout/Footer';
import { testimonials } from '@/data/achievements';
import { plans, priceFor } from '@/data/plans';
import { useApp } from '@/store/AppContext';
import { CheckoutModal } from '@/components/subscription/CheckoutModal';
import { NewsletterForm } from '@/components/common/NewsletterForm';
import { cn } from '@/lib/utils';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&q=85';

const features = [
  { icon: BrainCircuit, title: 'AI Personalized Workout', desc: 'Plans built around your goals, level, schedule and equipment — and they evolve as you progress.', color: 'text-lime-400' },
  { icon: Apple, title: 'Smart Nutrition Planning', desc: 'Balanced meal plans and macro targets that match your training and dietary preferences.', color: 'text-orange-400' },
  { icon: BarChart3, title: 'Progress Analytics', desc: 'Beautiful charts that turn your workouts, weight and calories into clear, actionable insights.', color: 'text-sky-400' },
  { icon: Activity, title: 'Daily Fitness Tracking', desc: 'Log workouts, steps, water and meals in seconds. See your streak grow every single day.', color: 'text-violet-400' },
  { icon: Sparkles, title: 'AI Fitness Coach', desc: 'Ask anything, anytime. Get practical, personalized answers on training, food and recovery.', color: 'text-pink-400' },
  { icon: Target, title: 'Goal-Based Training', desc: 'Whether you want to lose fat, build muscle or boost endurance — every plan starts with your goal.', color: 'text-emerald-400' },
];

const steps = [
  { n: '01', icon: HeartPulse, title: 'Tell us about yourself', desc: 'Share a few basics — age, height, weight, experience and the equipment you have.' },
  { n: '02', icon: Target, title: 'Choose your fitness goals', desc: 'Pick your primary goal, training days, session length and lifestyle preferences.' },
  { n: '03', icon: Sparkles, title: 'Get your AI-generated plan', desc: 'Receive a complete workout split and meal plan tailored specifically to you.' },
  { n: '04', icon: TrendingUp, title: 'Track progress and improve', desc: 'Log sessions, watch your charts grow and let your coach fine-tune your journey.' },
];

const categories = [
  { name: 'Strength Training', icon: Dumbbell, image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80', count: '12 exercises' },
  { name: 'Weight Loss', icon: Flame, image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=600&q=80', count: 'Fat-burning plans' },
  { name: 'Muscle Building', icon: Award, image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&q=80', count: 'Hypertrophy splits' },
  { name: 'Cardio', icon: Zap, image: 'https://images.unsplash.com/photo-1517963628607-235ccdd5476c?w=600&q=80', count: 'Conditioning' },
  { name: 'Beginner Fitness', icon: ShieldCheck, image: 'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?w=600&q=80', count: 'Start here' },
  { name: 'Flexibility', icon: Leaf, image: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&q=80', count: 'Mobility flows' },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, state } = useApp();
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [checkoutPlan, setCheckoutPlan] = useState<PlanId | null>(null);
  const currentPlanId = state.subscription && state.subscription.status !== 'canceled' ? state.subscription.plan : null;

  const start = () => navigate(isAuthenticated ? '/app' : '/register');
  const explore = () => navigate(isAuthenticated ? '/app/exercises' : '/register');

  return (
    <div className="min-h-screen overflow-x-hidden bg-base-100">
      <LandingNavbar />

      {/* HERO */}
      <section id="home" className="relative flex min-h-[92vh] items-center overflow-hidden pt-20">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Athlete training in a gym" className="h-full w-full object-cover object-center opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-base-100 via-base-100/95 to-base-100/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-transparent to-base-100/60" />
          <div className="absolute inset-0 grid-bg opacity-40" />
        </div>
        <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-lime-400/10 blur-[120px]" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-lime-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> AI-Powered Fitness Platform
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Train Smarter.<br />Get Stronger.<br /><span className="gradient-text">Become Unstoppable.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-gray-300 sm:text-lg">
              Your personal AI fitness coach builds workouts, nutrition plans and progress strategies tailored to your goals.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={start} className="btn-lime !px-7 !py-3.5 text-sm sm:text-base">Build My Fitness Plan <ArrowRight className="h-4 w-4" /></button>
              <button onClick={explore} className="btn-outline-lime !px-7 !py-3.5 text-sm sm:text-base"><Play className="h-4 w-4 fill-current" /> Explore Workouts</button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-gray-400">
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-lime-400" /> No credit card required</span>
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-lime-400" /> Plans in under 60 seconds</span>
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-lime-400" /> Works on any device</span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 animate-bounce text-gray-500 lg:block"><ChevronRight className="h-6 w-6 rotate-90" /></div>
      </section>

      {/* SOCIAL PROOF STRIP */}
      <section className="border-y border-white/5 bg-base-200/40 py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:grid-cols-4 sm:px-6 lg:px-8">
          {[
            { v: '36+', l: 'Expert exercises' }, { v: '12k+', l: 'Plans generated' },
            { v: '4.9/5', l: 'User rating' }, { v: '24/7', l: 'AI coach access' },
          ].map((s) => (
            <div key={s.l} className="text-center">
              <p className="font-display text-2xl font-extrabold text-lime-400 sm:text-3xl">{s.v}</p>
              <p className="mt-1 text-xs text-gray-500 sm:text-sm">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-20 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-lime-400">Everything you need</p>
            <h2 className="section-title">One platform. <span className="gradient-text">Every fitness need.</span></h2>
            <p className="mt-4 text-sm leading-relaxed text-gray-400 sm:text-base">Powerful tools that work together to keep you moving forward — no spreadsheets, no guesswork, no plateaus.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <div key={title} className="card-surface card-hover group p-6" style={{ animationDelay: `${i * 60}ms` }}>
                <div className={cn('mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/5', color)}><Icon className="h-6 w-6" /></div>
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-white/5 bg-base-200/30 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-lime-400">How it works</p>
            <h2 className="section-title">Your plan in <span className="gradient-text">4 simple steps</span></h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ n, icon: Icon, title, desc }, i) => (
              <div key={n} className="relative rounded-2xl border border-white/5 bg-base-200/70 p-6">
                <span className="absolute right-5 top-4 font-display text-4xl font-extrabold text-white/[.04]">{n}</span>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400"><Icon className="h-5 w-5" /></div>
                <h3 className="mt-5 font-display text-base font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-400">{desc}</p>
                {i < steps.length - 1 && <ChevronRight className="absolute -right-3 top-1/2 hidden h-6 w-6 text-lime-400/40 lg:block" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WORKOUT CATEGORIES */}
      <section id="workouts" className="scroll-mt-20 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-lime-400">Training library</p>
              <h2 className="section-title">Find your <span className="gradient-text">fit</span></h2>
              <p className="mt-3 max-w-xl text-sm text-gray-400">From first push-up to advanced hypertrophy — there's a path for every level.</p>
            </div>
            <button onClick={explore} className="btn-outline-lime self-start">Browse all exercises <ArrowRight className="h-4 w-4" /></button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {categories.map(({ name, icon: Icon, image, count }) => (
              <button key={name} onClick={explore} className="group relative h-44 overflow-hidden rounded-2xl text-left sm:h-52">
                <img src={image} alt={name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <div className="mb-2 inline-flex rounded-lg bg-lime-400/15 p-2 text-lime-400 backdrop-blur"><Icon className="h-4 w-4" /></div>
                  <h3 className="font-display text-sm font-bold sm:text-base">{name}</h3>
                  <p className="text-[11px] text-gray-400">{count}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* NUTRITION PREVIEW */}
      <section id="nutrition" className="scroll-mt-20 border-y border-white/5 bg-base-200/30 py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-lime-400">Smart nutrition</p>
            <h2 className="section-title">Fuel your body <span className="gradient-text">the right way</span></h2>
            <p className="mt-4 text-sm leading-relaxed text-gray-400">Get a personalized meal plan with balanced macros, portion guidance and realistic calorie targets — no extreme restriction, no crash diets.</p>
            <div className="mt-7 space-y-4">
              {[
                { icon: Utensils, t: 'Meal plans built for you', d: 'Breakfast, lunch, dinner and snacks matched to your diet.' },
                { icon: Timer, t: 'Track every bite', d: 'Quick food logging with instant macro and calorie updates.' },
                { icon: Flame, t: 'Safe, sustainable targets', d: 'General nutrition guidance with sensible calorie ranges.' },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400"><Icon className="h-4 w-4" /></div>
                  <div><p className="text-sm font-semibold">{t}</p><p className="text-xs text-gray-500">{d}</p></div>
                </div>
              ))}
            </div>
            <button onClick={start} className="btn-lime mt-8">Explore Nutrition <ArrowRight className="h-4 w-4" /></button>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-lime-400/5 blur-2xl" />
            <div className="card-surface relative p-4 sm:p-6">
              <div className="flex items-center justify-between"><div><p className="font-display font-bold">Today's Nutrition</p><p className="text-xs text-gray-500">Balanced plan for your goal</p></div><span className="chip text-lime-400">On track</span></div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { l: 'Calories', v: '2,140', u: 'kcal', c: 'text-lime-400' },
                  { l: 'Protein', v: '148', u: 'g', c: 'text-sky-400' },
                  { l: 'Carbs', v: '218', u: 'g', c: 'text-orange-400' },
                  { l: 'Fat', v: '68', u: 'g', c: 'text-violet-400' },
                ].map((s) => <div key={s.l} className="rounded-xl bg-base-300/50 p-4"><p className="text-xs text-gray-500">{s.l}</p><p className={cn('mt-1 font-display text-xl font-bold', s.c)}>{s.v}<span className="ml-1 text-xs font-normal text-gray-500">{s.u}</span></p></div>)}
              </div>
              <div className="mt-4 space-y-2">
                {['Breakfast · Overnight Oats with Berries', 'Lunch · Grilled Chicken Quinoa Bowl', 'Dinner · Baked Salmon with Greens'].map((m, i) => (
                  <div key={m} className="flex items-center gap-3 rounded-xl bg-white/[.03] p-3 text-sm">
                    <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold', i === 0 ? 'bg-lime-400/15 text-lime-400' : i === 1 ? 'bg-sky-400/15 text-sky-400' : 'bg-orange-400/15 text-orange-400')}>{i + 1}</span>
                    <span className="truncate text-gray-300">{m}</span>
                    <Check className="ml-auto h-4 w-4 shrink-0 text-lime-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-lime-400">Real results</p>
            <h2 className="section-title">Stories from <span className="gradient-text">our community</span></h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="card-surface card-hover flex flex-col p-6">
                <div className="flex gap-1 text-lime-400">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-gray-300">“{t.quote}”</p>
                <div className="mt-6 flex items-center gap-3 border-t border-white/5 pt-4">
                  <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                  <div><p className="text-sm font-semibold">{t.name}</p><p className="text-xs text-lime-400">{t.role}</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="scroll-mt-20 border-t border-white/5 bg-base-200/30 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-lime-400">Simple pricing</p>
            <h2 className="section-title">Invest in <span className="gradient-text">yourself</span></h2>
            <p className="mt-3 text-sm text-gray-400">Start free. Upgrade when you're ready for more.</p>
            <div className="mt-6 inline-flex rounded-xl border border-white/10 bg-base-100 p-1">
              {(['monthly', 'yearly'] as const).map((b) => (
                <button key={b} onClick={() => setBilling(b)} className={cn('rounded-lg px-5 py-2 text-sm font-semibold capitalize transition', billing === b ? 'bg-lime-400 text-base-100' : 'text-gray-400 hover:text-white')}>
                  {b}{b === 'yearly' && <span className="ml-1.5 text-[10px] text-lime-400">Save 20%</span>}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => {
              const price = priceFor(plan.id, billing);
              const isCurrent = currentPlanId === plan.id;
              const cta = isCurrent ? 'Current plan' : plan.id === 'free' ? 'Get Started Free' : plan.id === 'pro' ? `Start ${plan.trialDays}-Day Trial` : 'Go Elite';
              return (
                <div key={plan.id} className={cn('relative flex flex-col rounded-2xl border p-6 sm:p-7', isCurrent ? 'border-lime-400/60' : plan.recommended ? 'border-lime-400/40 bg-gradient-to-b from-lime-400/10 to-base-200 shadow-glow' : 'border-white/10 bg-base-200/70')}>
                  {plan.recommended && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-lime-400 px-4 py-1 text-[11px] font-bold uppercase tracking-wide text-base-100">Most Popular</span>}
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                    {isCurrent && <span className="chip !border-lime-400/40 !py-0.5 !text-[10px] !text-lime-400">Your plan</span>}
                  </div>
                  <p className="mt-1 text-sm text-gray-400">{plan.tagline}</p>
                  <div className="mt-5 flex items-end gap-1">
                    <span className="font-display text-4xl font-extrabold">${price}</span>
                    <span className="mb-1 text-sm text-gray-500">{plan.id === 'free' ? '/forever' : billing === 'yearly' ? '/year' : '/month'}</span>
                  </div>
                  <div className="my-6 h-px bg-white/10" />
                  <ul className="flex-1 space-y-3">
                    {plan.features.map((f) => <li key={f} className="flex items-start gap-2.5 text-sm text-gray-300"><Check className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />{f}</li>)}
                  </ul>
                  <button onClick={() => setCheckoutPlan(plan.id)} disabled={isCurrent} className={cn('mt-7 w-full', isCurrent ? 'btn-outline-lime !opacity-60' : plan.recommended ? 'btn-lime' : 'btn-outline-lime')}>{cta}</button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 grid-bg opacity-50" />
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-400/10 blur-[100px]" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <CalendarCheck2 className="mx-auto h-10 w-10 text-lime-400" />
          <h2 className="mt-5 font-display text-3xl font-extrabold sm:text-5xl">Your strongest self is <span className="gradient-text">one plan away.</span></h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-gray-400 sm:text-base">Join thousands of people training smarter with FitPilot AI. It takes less than a minute to get started.</p>
          <button onClick={start} className="btn-lime mt-8 !px-8 !py-3.5">Build My Fitness Plan <ArrowRight className="h-4 w-4" /></button>
          <div className="mx-auto mt-12 max-w-xl text-left">
            <p className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-lime-400" /> Get free training tips in your inbox</p>
            <NewsletterForm />
          </div>
        </div>
      </section>

      <Footer />

      <CheckoutModal planId={checkoutPlan} initialCycle={billing} onClose={() => setCheckoutPlan(null)} />
    </div>
  );
}
