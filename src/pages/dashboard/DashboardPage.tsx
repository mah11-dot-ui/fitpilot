import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Bot, CheckCircle2, Clock, Crown, Dumbbell, Droplets, Flame, Footprints,
  HeartPulse, Play, Plus, Scale, Sparkles, Target, Utensils, Zap,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useApp } from '@/store/AppContext';
import { useUpgrade } from '@/store/UpgradeContext';
import { canAccess } from '@/lib/access';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { ChartCard } from '@/components/common/ChartCard';
import { ProgressRing } from '@/components/common/ProgressRing';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { FormInput } from '@/components/common/FormInput';
import { WorkoutCard } from '@/components/workout/WorkoutCard';
import { getTodayWorkout } from '@/lib/planGenerator';
import { planById } from '@/data/plans';
import { weeklyActivity, achievements } from '@/data/achievements';
import { calculateTargets, dailyMotivation, greeting, prettyDate, todayKey } from '@/lib/utils';

export function DashboardPage() {
  const { state, user, logWeight, addWater } = useApp();
  const { requestUpgrade } = useUpgrade();
  const navigate = useNavigate();
  const [weightOpen, setWeightOpen] = useState(false);
  const [weight, setWeight] = useState(String(user?.currentWeight ?? ''));
  const [activeChart, setActiveChart] = useState<'minutes' | 'calories'>('minutes');

  const targets = useMemo(() => calculateTargets(user ?? {}), [user]);
  const today = todayKey();
  const todayWorkouts = state.workoutHistory.filter((w) => w.date === today);
  const caloriesBurned = todayWorkouts.reduce((s, w) => s + w.calories, 0) || Math.round(targets.calories * 0.18);
  const workoutMinutes = todayWorkouts.reduce((s, w) => s + w.durationMinutes, 0) || (user?.sessionDuration ?? 45);
  const steps = state.steps[today] ?? 0;
  const water = state.waterEntries.filter((w) => w.date === today).reduce((s, w) => s + w.amount, 0);
  const todayPlan = getTodayWorkout(state.workoutPlan);
  const goalStart = state.weightHistory[0]?.weight ?? user?.currentWeight ?? 80;
  const currentWeight = user?.currentWeight ?? goalStart;
  const targetWeight = user?.targetWeight ?? currentWeight;
  const totalToLose = Math.max(goalStart - targetWeight, 1);
  const lost = Math.max(goalStart - currentWeight, 0);
  const goalPct = Math.min(Math.round((lost / totalToLose) * 100), 100);
  const weeklyDone = state.workoutHistory.filter((w) => {
    const d = new Date(w.date + 'T00:00:00');
    const now = new Date();
    const diff = (now.getTime() - d.getTime()) / 86400000;
    return diff >= 0 && diff < 7;
  }).length;
  const chartData = weeklyActivity.map((d) => ({ ...d, value: activeChart === 'minutes' ? d.workoutMinutes : d.calories }));
  const recent = state.workoutHistory.slice(0, 4);
  const activePlanId = state.subscription && state.subscription.status !== 'canceled' ? state.subscription.plan : 'free';
  const activePlan = planById(activePlanId);
  const isFree = !canAccess(state, 'unlimitedRegen');

  const quickActions = [
    { icon: Play, label: 'Start Workout', sub: 'Begin today’s session', onClick: () => todayPlan && !todayPlan.isRest ? navigate(`/app/workout/${todayPlan.id}`) : navigate('/app/plan'), color: 'text-lime-400' },
    { icon: Utensils, label: 'Generate Meal Plan', sub: 'Fresh ideas for today', onClick: () => canAccess(state, 'nutritionPlanner') ? navigate('/app/nutrition') : requestUpgrade('pro'), color: 'text-orange-400' },
    { icon: Bot, label: 'Ask AI Coach', sub: 'Get instant guidance', onClick: () => canAccess(state, 'coach') ? navigate('/app/coach') : requestUpgrade('pro'), color: 'text-sky-400' },
    { icon: Scale, label: 'Log Weight', sub: 'Track your progress', onClick: () => setWeightOpen(true), color: 'text-violet-400' },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Your fitness command center"
        title={`${greeting()}, ${user?.fullName?.split(' ')[0] || 'Athlete'} 👋`}
        subtitle="Ready to make today count?"
        action={
          <div className="flex items-center gap-2">
            <span className="hidden rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-gray-400 sm:block">
              {prettyDate(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <Link to="/app/plan" className="btn-lime !py-2.5 text-xs sm:text-sm"><Plus className="h-4 w-4" /> New Plan</Link>
          </div>
        }
      />

      {/* MOTIVATION BANNER */}
      <div className="relative mb-6 overflow-hidden rounded-2xl border border-lime-400/20 bg-gradient-to-r from-lime-400/10 via-base-200/60 to-transparent p-5 sm:p-6">
        <div className="absolute -right-6 -top-8 h-40 w-40 rounded-full bg-lime-400/10 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400 sm:flex"><Sparkles className="h-5 w-5" /></div>
          <div>
            <p className="text-sm font-semibold sm:text-base">{dailyMotivation()}</p>
            <p className="mt-1 text-xs text-gray-400">You're {weeklyDone} of {user?.workoutDays ?? 4} planned sessions in this week. Keep the momentum going! 🔥</p>
          </div>
        </div>
      </div>

      {isFree && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime-400/20 bg-lime-400/[.04] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400"><Crown className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-semibold">Unlock more with Pro</p>
              <p className="mt-0.5 text-xs text-gray-400">Free includes 3-day splits and limited monthly regenerations. Go Pro for up to 7 training days, unlimited regenerations, meal planning and AI coaching.</p>
            </div>
          </div>
          <button onClick={() => requestUpgrade('pro')} className="btn-outline-lime !py-2 !text-xs"><Crown className="h-3.5 w-3.5" /> Upgrade to Pro</button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
        <StatCard label="Calories Burned" value={caloriesBurned.toLocaleString()} unit="kcal" icon={Flame} accent="orange" trend="Today" sublabel="active energy" />
        <StatCard label="Workout Duration" value={workoutMinutes} unit="min" icon={Clock} accent="lime" trend="Today" sublabel="planned session" />
        <StatCard label="Steps" value={steps.toLocaleString()} icon={Footprints} accent="blue" trend={`${Math.min(Math.round((steps / 10000) * 100), 100)}%`} sublabel="of 10k goal" />
        <StatCard label="Water Intake" value={(water / 1000).toFixed(2)} unit="L" icon={Droplets} accent="purple" trend={`${Math.min(Math.round((water / targets.water) * 100), 100)}%`} sublabel={`of ${(targets.water / 1000).toFixed(1)}L`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* LEFT COLUMN */}
        <div className="space-y-6 xl:col-span-2">
          {/* TODAY'S WORKOUT */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Today's Workout</h2>
              <Link to="/app/plan" className="flex items-center gap-1 text-xs font-semibold text-lime-400 hover:underline">View full plan <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            {todayPlan ? (
              <div className={todayPlan.isRest ? '' : ''}>
                <WorkoutCard day={todayPlan} />
                {!todayPlan.isRest && (
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {todayPlan.exercises.slice(0, 6).map((ex) => (
                      <div key={ex.id} className="flex items-center gap-2 rounded-xl border border-white/5 bg-base-200/60 p-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-[10px] font-bold text-lime-400">{ex.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}</span>
                        <div className="min-w-0"><p className="truncate text-xs font-medium">{ex.name}</p><p className="text-[10px] text-gray-500">{ex.plannedSets}×{ex.plannedReps}</p></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <EmptyState icon={<Dumbbell className="h-7 w-7" />} title="No workout plan yet" description="Generate a personalized plan from your onboarding data to see your daily sessions here." action={<Link to="/app/plan" className="btn-lime">Generate Plan</Link>} />
            )}
          </section>

          {/* WEEKLY ACTIVITY */}
          <ChartCard
            title="Weekly Activity"
            subtitle="Your training consistency over the last 7 days"
            action={
              <div className="flex rounded-lg border border-white/10 p-0.5">
                {(['minutes', 'calories'] as const).map((v) => (
                  <button key={v} onClick={() => setActiveChart(v)} className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${activeChart === v ? 'bg-lime-400 text-base-100' : 'text-gray-400 hover:text-white'}`}>{v}</button>
                ))}
              </div>
            }
          >
            <div className="h-56 w-full sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 4, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <Tooltip cursor={{ fill: 'rgba(163,230,53,.05)' }} formatter={(value: number) => [`${value} ${activeChart === 'minutes' ? 'min' : 'kcal'}`, activeChart === 'minutes' ? 'Duration' : 'Calories']} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={38}>
                    {chartData.map((entry, i) => <Cell key={i} fill={entry.value === 0 ? 'rgba(255,255,255,.08)' : i === new Date().getDay() - 1 ? '#A3E635' : 'rgba(163,230,53,.55)'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* RECENT ACTIVITY */}
          <ChartCard title="Recent Workouts" subtitle="Your latest completed sessions" action={<Link to="/app/history" className="text-xs font-semibold text-lime-400 hover:underline">View all</Link>}>
            {recent.length ? (
              <div className="space-y-2">
                {recent.map((w) => (
                  <div key={w.id} className="flex items-center gap-3 rounded-xl bg-white/[.03] p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400"><CheckCircle2 className="h-4 w-4" /></div>
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{w.name}</p><p className="text-xs text-gray-500">{prettyDate(w.date)} · {w.focus}</p></div>
                    <div className="text-right"><p className="text-sm font-semibold">{w.durationMinutes} min</p><p className="text-[11px] text-gray-500">{w.calories} kcal</p></div>
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No workouts logged yet" description="Complete your first workout and it will appear here." />}
          </ChartCard>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          {/* GOAL PROGRESS */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between"><h3 className="font-display text-base font-bold">Goal Progress</h3><Target className="h-5 w-5 text-lime-400" /></div>
            <div className="mt-4 flex items-center justify-center">
              <ProgressRing value={goalPct} size={148} stroke={12} label={`${goalPct}%`} sublabel="to goal">
                <div className="text-center"><span className="font-display text-2xl font-bold">{goalPct}%</span><span className="mt-1 block text-[11px] text-gray-400">to goal</span></div>
              </ProgressRing>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-base-300/50 p-2.5"><p className="text-[10px] text-gray-500">Start</p><p className="mt-0.5 text-sm font-bold">{goalStart} kg</p></div>
              <div className="rounded-xl bg-lime-400/10 p-2.5"><p className="text-[10px] text-lime-400/80">Current</p><p className="mt-0.5 text-sm font-bold text-lime-400">{currentWeight} kg</p></div>
              <div className="rounded-xl bg-base-300/50 p-2.5"><p className="text-[10px] text-gray-500">Target</p><p className="mt-0.5 text-sm font-bold">{targetWeight} kg</p></div>
            </div>
            <div className="mt-4 border-t border-white/5 pt-4">
              <div className="flex items-center justify-between text-xs"><span className="text-gray-400">Weekly goal completion</span><span className="font-semibold text-lime-400">{weeklyDone}/{user?.workoutDays ?? 4} sessions</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-lime-400 transition-all duration-700" style={{ width: `${Math.min((weeklyDone / (user?.workoutDays ?? 4)) * 100, 100)}%` }} /></div>
            </div>
            <button onClick={() => setWeightOpen(true)} className="btn-outline-lime mt-4 w-full !py-2 text-xs"><Scale className="h-3.5 w-3.5" /> Log today's weight</button>
          </div>

          {/* QUICK ACTIONS */}
          <div className="card-surface p-5">
            <h3 className="font-display text-base font-bold">Quick Actions</h3>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {quickActions.map(({ icon: Icon, label, sub, onClick, color }) => (
                <button key={label} onClick={onClick} className="group rounded-xl border border-white/5 bg-white/[.02] p-3 text-left transition hover:border-lime-400/30 hover:bg-lime-400/5">
                  <Icon className={`h-5 w-5 ${color}`} />
                  <p className="mt-2 text-xs font-semibold leading-tight">{label}</p>
                  <p className="mt-0.5 text-[10px] text-gray-500">{sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* ACHIEVEMENTS */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between"><h3 className="font-display text-base font-bold">Achievements</h3><Link to="/app/progress" className="text-xs text-lime-400 hover:underline">View all</Link></div>
            <div className="mt-4 flex flex-wrap gap-2">
              {achievements.slice(0, 6).map((a) => {
                const unlocked = state.achievements.includes(a.id);
                return <div key={a.id} title={a.description} className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${unlocked ? 'bg-lime-400/10' : 'bg-white/[.03] opacity-35 grayscale'}`}>{a.icon}</div>;
              })}
            </div>
            <p className="mt-3 text-xs text-gray-500">{state.achievements.length} of {achievements.length} badges unlocked</p>
          </div>

          {/* WATER QUICK ADD */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between"><div><h3 className="font-display text-base font-bold">Hydration</h3><p className="text-xs text-gray-500">{(water / 1000).toFixed(2)}L of {(targets.water / 1000).toFixed(1)}L</p></div><Droplets className="h-5 w-5 text-sky-400" /></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-sky-400 transition-all duration-700" style={{ width: `${Math.min((water / targets.water) * 100, 100)}%` }} /></div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => addWater(250)} className="btn-outline-lime !py-2 !text-xs">+ 250 ml</button>
              <button onClick={() => addWater(500)} className="btn-outline-lime !py-2 !text-xs">+ 500 ml</button>
            </div>
          </div>

          {/* SUBSCRIPTION */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-400">Your membership</p>
                <p className="mt-1 flex items-center gap-1.5 font-display text-lg font-bold"><Crown className="h-4 w-4 text-lime-400" />{activePlan.name} plan</p>
              </div>
              <span className="chip !border-lime-400/30 !text-[10px] !text-lime-400">{state.subscription?.status === 'trialing' ? 'Free trial' : state.subscription?.status === 'canceled' ? 'Canceled' : 'Active'}</span>
            </div>
            <p className="mt-2 text-xs text-gray-500">{activePlanId === 'free' ? 'Unlock unlimited plans, AI coaching and more.' : 'All premium features are unlocked. Manage your plan anytime.'}</p>
            <button onClick={() => navigate('/app/settings#subscription')} className="btn-outline-lime mt-4 w-full !py-2 !text-xs">Manage subscription</button>
          </div>
        </div>
      </div>

      {/* FLOATING SUGGESTION */}
      <div className="mt-6 rounded-2xl border border-sky-400/20 bg-sky-400/5 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400"><Zap className="h-4 w-4" /></div>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Tip of the day</p>
            <p className="mt-1 text-xs leading-relaxed text-gray-400">Did you know? Training at the same time each day helps your body adapt and makes the habit stick. Your AI coach can help you build a schedule that works for you.</p>
            <button onClick={() => canAccess(state, 'coach') ? navigate('/app/coach') : requestUpgrade('pro')} className="mt-2 flex items-center gap-1 text-xs font-semibold text-sky-400 hover:underline">Ask your coach <ArrowRight className="h-3 w-3" /></button>
          </div>
        </div>
      </div>

      <Modal open={weightOpen} onClose={() => setWeightOpen(false)} title="Log your weight" size="sm">
        <p className="mb-4 text-sm text-gray-400">Record your weight for today to keep your progress chart up to date.</p>
        <FormInput label="Weight (kg)" type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 78.5" />
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-lime-400/5 p-3 text-xs text-gray-400"><HeartPulse className="h-4 w-4 text-lime-400" /> Weigh yourself at the same time each day for the most consistent trend.</div>
        <button onClick={() => { const n = Number(weight); if (n > 0) { logWeight(n); setWeightOpen(false); } }} disabled={!Number(weight) || Number(weight) <= 0} className="btn-lime mt-5 w-full">Save weight</button>
      </Modal>
    </div>
  );
}
