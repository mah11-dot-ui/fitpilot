import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Award, CalendarDays, Camera, CheckCircle2, Dumbbell, Flame, Lock,
  Plus, Scale, Target, Trash2, TrendingDown, Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '@/store/AppContext';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { ChartCard } from '@/components/common/ChartCard';
import { ProgressCard } from '@/components/progress/ProgressCard';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { FormInput } from '@/components/common/FormInput';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { achievements, monthlyActivity, weeklyActivity } from '@/data/achievements';
import { clamp, prettyDate, todayKey, uid } from '@/lib/utils';
import { canAccess, historyLimit } from '@/lib/access';
import { UpgradeGate } from '@/components/subscription/UpgradeGate';
import type { Achievement } from '@/types';

interface ProgressPhoto {
  id: string;
  dataUrl: string;
  date: string;
  name: string;
}

const PHOTOS_KEY = 'fitpilot_progress_photos_v1';
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

function loadPhotos(): ProgressPhoto[] {
  try {
    const raw = localStorage.getItem(PHOTOS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is ProgressPhoto =>
        Boolean(p) && typeof p.id === 'string' && typeof p.dataUrl === 'string',
    );
  } catch {
    return [];
  }
}

export function ProgressPage() {
  const { state, user, logWeight, removeWeight, setGoalWeight } = useApp();
  const hasAnalytics = canAccess(state, 'advancedAnalytics');
  const hasPhotos = canAccess(state, 'progressPhotos');

  const [period, setPeriod] = useState<'week' | 'month'>('month');
  const [logOpen, setLogOpen] = useState(false);
  const [logValue, setLogValue] = useState(String(user?.currentWeight ?? ''));
  const [goalOpen, setGoalOpen] = useState(false);
  const [goalValue, setGoalValue] = useState(String(user?.targetWeight ?? ''));
  const [photos, setPhotos] = useState<ProgressPhoto[]>(loadPhotos);
  const [pendingPhotoId, setPendingPhotoId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos));
    } catch {
      toast.error('Photo storage is full — remove an old photo to add a new one');
    }
  }, [photos]);

  const sortedWeights = useMemo(
    () => [...state.weightHistory].sort((a, b) => a.date.localeCompare(b.date)),
    [state.weightHistory],
  );
  const weightData = useMemo(
    () => sortedWeights.map((w) => ({
      date: prettyDate(w.date, { month: 'short', day: 'numeric' }),
      weight: w.weight,
    })),
    [sortedWeights],
  );

  const current = user?.currentWeight ?? sortedWeights[sortedWeights.length - 1]?.weight ?? 0;
  const start = sortedWeights[0]?.weight ?? current;
  const target = user?.targetWeight ?? current;
  const lost = Math.max(start - current, 0);
  const goalPct = (() => {
    if (!current || !target) return 0;
    if (target === current || target === start) return target === current ? 100 : 0;
    const denominator = Math.abs(target - start);
    const numerator = target < start ? start - current : current - start;
    return clamp(Math.round((numerator / denominator) * 100), 0, 100);
  })();

  const now = new Date();
  const withinDays = (dateKey: string, days: number) => {
    const d = new Date(`${dateKey}T00:00:00`);
    const diff = (now.getTime() - d.getTime()) / 86400000;
    return diff >= 0 && diff < days;
  };
  const windowDays = period === 'week' ? 7 : 30;
  const periodWorkouts = state.workoutHistory.filter((w) => withinDays(w.date, windowDays));
  const periodMinutes = periodWorkouts.reduce((sum, w) => sum + w.durationMinutes, 0);
  const periodCalories = periodWorkouts.reduce((sum, w) => sum + w.calories, 0);

  const achievementProgress = (a: Achievement): number | null => {
    const count = state.workoutHistory.length;
    switch (a.id) {
      case 'first-workout':
      case 'workouts-10':
      case 'workouts-25':
        return clamp(Math.round((count / a.requirement) * 100), 0, 100);
      case 'streak-7':
        return clamp(Math.round((state.streak / a.requirement) * 100), 0, 100);
      case 'hydration-hero':
        return clamp(Math.round((new Set(state.waterEntries.map((w) => w.date)).size / a.requirement) * 100), 0, 100);
      case 'meal-prep':
        return clamp(Math.round((state.foodDiary.length / a.requirement) * 100), 0, 100);
      case 'goal-milestone': {
        if (!start || !target || start === target) return null;
        const denominator = Math.abs(target - start);
        const numerator = target < start ? start - current : current - start;
        return clamp(Math.round((numerator / denominator) * 100), 0, 100);
      }
      default:
        return null;
    }
  };

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;
    const images = files.filter((f) => f.type.startsWith('image/'));
    const accepted = images.filter((f) => f.size <= MAX_PHOTO_BYTES);
    if (images.length !== files.length) toast.error('Only image files can be uploaded');
    if (accepted.length !== images.length) toast.error('Images must be smaller than 4 MB');
    if (!accepted.length) return;
    let loaded = 0;
    accepted.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotos((prev) => [
          ...prev,
          { id: uid('photo'), dataUrl: String(reader.result), date: todayKey(), name: file.name },
        ]);
        loaded += 1;
        if (loaded === accepted.length) toast.success(`${loaded} progress photo${loaded > 1 ? 's' : ''} added`);
      };
      reader.onerror = () => toast.error(`Could not read ${file.name}`);
      reader.readAsDataURL(file);
    });
  };

  const saveWeight = () => {
    const value = Number(logValue);
    if (!Number.isFinite(value) || value <= 0 || value > 500) {
      toast.error('Enter a valid weight between 0 and 500 kg');
      return;
    }
    logWeight(value);
    setLogOpen(false);
  };

  const saveGoal = () => {
    const value = Number(goalValue);
    if (!Number.isFinite(value) || value <= 0 || value > 500) {
      toast.error('Enter a valid goal weight between 0 and 500 kg');
      return;
    }
    setGoalWeight(value);
    setGoalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Track the journey"
        title="Your Progress"
        subtitle="Every rep, every meal and every kilogram adds up. Here is the bigger picture."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-white/10 bg-base-200/60 p-0.5">
              {(['week', 'month'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${period === p ? 'bg-lime-400 text-gray-900' : 'text-gray-400 hover:text-white'}`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button onClick={() => { setLogValue(String(user?.currentWeight ?? '')); setLogOpen(true); }} className="btn-lime !py-2 text-xs sm:text-sm">
              <Plus className="h-4 w-4" /> Log weight
            </button>
          </div>
        }
      />

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Current Weight" value={current ? current.toFixed(1) : '—'} unit="kg" icon={Scale} accent="lime" sublabel={target ? `Goal ${target} kg` : 'No goal set'} />
        <StatCard label="Weight Lost" value={lost.toFixed(1)} unit="kg" icon={TrendingDown} accent="blue" sublabel={`From ${start.toFixed(1)} kg start`} />
        <StatCard label="Total Workouts" value={state.workoutHistory.length} icon={Dumbbell} accent="purple" sublabel="all time" />
        <StatCard label={period === 'week' ? 'Workouts This Week' : 'Workouts This Month'} value={periodWorkouts.length} icon={CalendarDays} accent="lime" sublabel={`${periodMinutes} min trained`} />
        <StatCard label="Current Streak" value={state.streak} unit="days" icon={Flame} accent="orange" sublabel="keep it burning" />
        <StatCard label="Goal Completion" value={`${goalPct}%`} icon={Target} accent="lime" sublabel={`${periodCalories.toLocaleString()} kcal this ${period}`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <ChartCard
            title="Weight Progress"
            subtitle="Your weight trend over time"
            action={
              <button onClick={() => { setGoalValue(String(user?.targetWeight ?? '')); setGoalOpen(true); }} className="text-xs font-semibold text-lime-400 hover:underline">
                {user?.targetWeight ? 'Edit goal' : 'Set goal'}
              </button>
            }
          >
            {weightData.length ? (
              <div className="h-64 w-full sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <Tooltip formatter={(value) => [`${Number(value).toFixed(1)} kg`, 'Weight']} />
                    {target > 0 && <ReferenceLine y={target} stroke="#A3E635" strokeDasharray="4 4" />}
                    <Line type="monotone" dataKey="weight" stroke="#A3E635" strokeWidth={3} dot={{ r: 3, fill: '#A3E635' }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState icon={<Scale className="h-7 w-7" />} title="No weight entries yet" description="Log your weight to start tracking your trend." action={<button onClick={() => setLogOpen(true)} className="btn-lime">Log weight</button>} />
            )}
          </ChartCard>

          {!hasAnalytics ? (
            <UpgradeGate feature="advancedAnalytics" compact description="Weekly and monthly activity charts are part of Pro analytics. Your weight trend and goal stats remain available on the free plan." />
          ) : period === 'week' ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard title="Weekly Workouts" subtitle="Training minutes per day">
                <div className="h-56 w-full sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyActivity} margin={{ top: 5, right: 4, left: -28, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <Tooltip cursor={{ fill: 'rgba(163,230,53,.05)' }} formatter={(value) => [`${value} min`, 'Duration']} />
                      <Bar dataKey="workoutMinutes" radius={[6, 6, 0, 0]} maxBarSize={36}>
                        {weeklyActivity.map((entry, i) => <Cell key={i} fill={entry.workoutMinutes === 0 ? 'rgba(255,255,255,.08)' : 'rgba(163,230,53,.7)'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
              <ChartCard title="Calorie Activity" subtitle="Calories burned this week">
                <div className="h-56 w-full sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyActivity} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="calorieFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#fb923c" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="#fb923c" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <Tooltip formatter={(value) => [`${value} kcal`, 'Calories']} />
                      <Area type="monotone" dataKey="calories" stroke="#fb923c" strokeWidth={2} fill="url(#calorieFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard title="Monthly Activity" subtitle="Workouts completed each week">
                <div className="h-56 w-full sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyActivity} margin={{ top: 5, right: 4, left: -28, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <Tooltip cursor={{ fill: 'rgba(163,230,53,.05)' }} formatter={(value) => [`${value} workouts`, 'Sessions']} />
                      <Bar dataKey="workouts" radius={[6, 6, 0, 0]} maxBarSize={44} fill="#A3E635" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
              <ChartCard title="Monthly Calories" subtitle="Energy burned each week">
                <div className="h-56 w-full sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyActivity} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="monthlyCalorieFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#818cf8" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="#818cf8" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                      <Tooltip formatter={(value) => [`${value} kcal`, 'Calories']} />
                      <Area type="monotone" dataKey="calories" stroke="#818cf8" strokeWidth={2} fill="url(#monthlyCalorieFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <ProgressCard
            title="Goal completion"
            value={`${goalPct}%`}
            subtitle={target ? `${current.toFixed(1)} / ${target} kg` : 'Set a target weight to track this'}
            progress={goalPct}
            icon={<Target className="h-5 w-5" />}
          />
          <ProgressCard
            title={`Workouts this ${period}`}
            value={`${periodWorkouts.length}`}
            subtitle={`${periodMinutes} minutes · ${periodCalories.toLocaleString()} kcal`}
            progress={clamp(Math.round((periodWorkouts.length / Math.max(user?.workoutDays ?? 4, 1)) * 100), 0, 100)}
            color="#38bdf8"
            icon={<CalendarDays className="h-5 w-5" />}
          />

          <div className="card-surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">Weight History</h3>
              <Scale className="h-5 w-5 text-lime-400" />
            </div>
            {sortedWeights.length ? (
              <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                {[...sortedWeights].reverse().slice(0, historyLimit(state)).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[.03] px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{entry.weight.toFixed(1)} kg</p>
                      <p className="text-[11px] text-gray-500">{prettyDate(entry.date)}</p>
                    </div>
                    <button
                      onClick={() => removeWeight(entry.id)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-error/10 hover:text-error"
                      aria-label={`Remove weight entry from ${prettyDate(entry.date)}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted mt-3">No weight entries recorded yet.</p>
            )}
            <button onClick={() => { setLogValue(String(user?.currentWeight ?? '')); setLogOpen(true); }} className="btn-outline-lime mt-4 w-full !py-2 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add entry
            </button>
          </div>
        </div>
      </div>

      {/* ACHIEVEMENTS */}
      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-lime-400" />
            <h2 className="font-display text-lg font-bold">Achievements</h2>
          </div>
          <span className="chip">{state.achievements.length} of {achievements.length} unlocked</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {achievements.map((a) => {
            const unlocked = state.achievements.includes(a.id);
            const progress = achievementProgress(a);
            return (
              <div key={a.id} className={`card-surface p-4 transition ${unlocked ? 'border-lime-400/25' : 'opacity-60'}`}>
                <div className="flex items-start gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${unlocked ? 'bg-lime-400/15' : 'bg-white/5 grayscale'}`}>
                    {unlocked ? a.icon : <Lock className="h-5 w-5 text-gray-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-semibold">{a.name}</p>
                      {unlocked && <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-400" />}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-gray-500">{a.description}</p>
                  </div>
                </div>
                {progress !== null && (
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-[10px] text-gray-500">
                      <span className="capitalize">{a.category}</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div className={`h-full rounded-full transition-all duration-700 ${unlocked ? 'bg-lime-400' : 'bg-sky-400/70'}`} style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* PROGRESS PHOTOS */}
      {hasPhotos ? (
      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-lime-400" />
            <h2 className="font-display text-lg font-bold">Progress Photos</h2>
          </div>
          <label className="btn-outline-lime cursor-pointer !py-2 text-xs">
            <Upload className="h-4 w-4" /> Upload photos
            <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
          </label>
        </div>
        {photos.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {photos.map((photo) => (
              <div key={photo.id} className="group relative overflow-hidden rounded-xl border border-white/10 bg-base-200">
                <img src={photo.dataUrl} alt={photo.name} className="h-36 w-full object-cover sm:h-40" />
                <div className="flex items-center justify-between gap-1 p-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-medium">{photo.name}</p>
                    <p className="text-[10px] text-gray-500">{prettyDate(photo.date)}</p>
                  </div>
                  <button
                    onClick={() => setPendingPhotoId(photo.id)}
                    className="shrink-0 rounded-lg p-1.5 text-gray-500 transition hover:bg-error/10 hover:text-error"
                    aria-label={`Delete ${photo.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Camera className="h-7 w-7" />}
            title="No photos yet"
            description="Upload a few progress pictures to visually track how far you have come. Photos stay on this device."
          />
        )}
      </section>

      ) : (
        <div className="mt-8">
          <UpgradeGate feature="progressPhotos" description="Keep a private visual timeline of your transformation with the Elite progress photo gallery. Photos stay on your device." />
        </div>
      )}

      {/* LOG WEIGHT MODAL */}
      <Modal open={logOpen} onClose={() => setLogOpen(false)} title="Log your weight" size="sm">
        <p className="mb-4 text-sm text-gray-400">Record today's weight to keep your progress chart accurate.</p>
        <FormInput label="Weight (kg)" type="number" step="0.1" min="1" max="500" value={logValue} onChange={(e) => setLogValue(e.target.value)} placeholder="e.g. 78.5" />
        <button onClick={saveWeight} disabled={!Number(logValue) || Number(logValue) <= 0} className="btn-lime mt-5 w-full">Save weight</button>
      </Modal>

      {/* GOAL WEIGHT MODAL */}
      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title={user?.targetWeight ? 'Edit goal weight' : 'Set goal weight'} size="sm">
        <p className="mb-4 text-sm text-gray-400">Set a realistic target — small, steady changes are the ones that stick.</p>
        <FormInput label="Goal weight (kg)" type="number" step="0.1" min="1" max="500" value={goalValue} onChange={(e) => setGoalValue(e.target.value)} placeholder="e.g. 72" />
        <button onClick={saveGoal} disabled={!Number(goalValue) || Number(goalValue) <= 0} className="btn-lime mt-5 w-full">Save goal</button>
      </Modal>

      <ConfirmDialog
        open={pendingPhotoId !== null}
        onClose={() => setPendingPhotoId(null)}
        onConfirm={() => {
          if (pendingPhotoId) {
            setPhotos((prev) => prev.filter((p) => p.id !== pendingPhotoId));
            toast.success('Progress photo deleted');
          }
        }}
        title="Delete this photo?"
        message="This progress photo will be permanently removed from your device."
        confirmLabel="Delete"
      />
    </div>
  );
}
