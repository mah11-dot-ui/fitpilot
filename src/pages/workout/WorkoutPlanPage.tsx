import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban, CalendarDays, CalendarPlus, Check, CheckCircle2, ChevronDown, Clock, Dumbbell,
  Info, MapPin, Pencil, Play, Repeat2, RefreshCw, Signal, SkipForward, Sparkles, Target,
  type LucideIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '@/store/AppContext';
import { useUpgrade } from '@/store/UpgradeContext';
import { canAccess, FREE_REGENERATIONS_PER_MONTH } from '@/lib/access';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { WorkoutCard } from '@/components/workout/WorkoutCard';
import { exercises } from '@/data/exercises';
import type {
  Difficulty, Equipment, Exercise, FitnessLevel, PlannedExercise, WorkoutDay, WorkoutLocation,
} from '@/types';
import { cn, goalLabels, levelLabels, prettyDate, todayKey } from '@/lib/utils';

const STORAGE_KEY = 'fitpilot_plan_exercise_progress_v1';

type ExerciseStatus = 'completed' | 'skipped';
type ProgressMap = Record<string, ExerciseStatus>;
type EditValues = Record<string, { sets: number; reps: string; rest: number }>;

function readProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

const LEVEL_ALLOWED: Record<FitnessLevel, Difficulty[]> = {
  beginner: ['Beginner'],
  intermediate: ['Beginner', 'Intermediate'],
  advanced: ['Beginner', 'Intermediate', 'Advanced'],
};

const LOCATION_EQUIPMENT: Record<WorkoutLocation, Equipment[]> = {
  home: ['Bodyweight', 'Dumbbells', 'Kettlebell', 'Resistance Band', 'Yoga Mat', 'Jump Rope'],
  gym: ['Bodyweight', 'Dumbbells', 'Barbell', 'Kettlebell', 'Resistance Band', 'Machine', 'Pull-up Bar', 'Yoga Mat', 'Jump Rope'],
  outdoors: ['Bodyweight', 'Jump Rope', 'Resistance Band', 'Yoga Mat'],
};

function getAllowedEquipment(location: WorkoutLocation = 'home', userEquipment?: Equipment[]): Set<Equipment> {
  const base = LOCATION_EQUIPMENT[location];
  const allowed = userEquipment?.length ? base.filter((e) => userEquipment.includes(e)) : base;
  const set = new Set<Equipment>(allowed);
  set.add('Bodyweight');
  return set;
}

function nextWeekday(dayIndex: number): string {
  const date = new Date();
  const jsDay = date.getDay();
  const currentIndex = jsDay === 0 ? 6 : jsDay - 1;
  let diff = dayIndex - currentIndex;
  if (diff < 0) diff += 7;
  date.setDate(date.getDate() + diff);
  return todayKey(date);
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function Meta({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[.02] p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400"><Icon className="h-4 w-4" /></span>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-gray-500">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

export function WorkoutPlanPage() {
  const { state, user, generatePlan, regeneratePlan, updateWorkoutDay, scheduleWorkout } = useApp();
  const { requestUpgrade } = useUpgrade();
  const plan = state.workoutPlan;

  const isFree = !canAccess(state, 'unlimitedRegen');
  const currentMonth = new Date().toISOString().slice(0, 7);
  const remainingRegens = state.regenerationMonth === currentMonth
    ? Math.max(0, FREE_REGENERATIONS_PER_MONTH - state.regenerationCount)
    : FREE_REGENERATIONS_PER_MONTH;

  const [progress, setProgress] = useState<ProgressMap>(readProgress);
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [openDetails, setOpenDetails] = useState<Record<string, boolean>>({});
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [replaceTarget, setReplaceTarget] = useState<{ dayId: string; exerciseId: string } | null>(null);
  const [replaceQuery, setReplaceQuery] = useState('');
  const [editDayId, setEditDayId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<EditValues>({});

  // Persist completion / skip marks across refreshes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage may be unavailable; progress simply stays in memory.
    }
  }, [progress]);

  const keyFor = (dayId: string, exerciseId: string) => `${dayId}:${exerciseId}`;

  const toggleComplete = (key: string, name: string) => {
    const wasComplete = progress[key] === 'completed';
    setProgress((prev) => {
      const next = { ...prev };
      if (wasComplete) delete next[key];
      else next[key] = 'completed';
      return next;
    });
    toast(wasComplete ? `${name} marked as not done` : `${name} completed — nice work!`);
  };

  const toggleSkip = (key: string, name: string) => {
    const wasSkipped = progress[key] === 'skipped';
    setProgress((prev) => {
      const next = { ...prev };
      if (wasSkipped) delete next[key];
      else next[key] = 'skipped';
      return next;
    });
    toast(wasSkipped ? `${name} restored to your plan` : `${name} skipped`);
  };

  const handleGenerate = () => {
    try {
      setProgress({});
      generatePlan();
    } catch {
      toast.error('Please complete your profile before generating a plan.');
    }
  };

  const handleRegenerate = () => {
    setProgress({});
    setExpandedDays({});
    setOpenDetails({});
    try {
      regeneratePlan();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not regenerate your plan. Please try again.');
      requestUpgrade('pro');
    }
  };

  const handleSchedule = (day: WorkoutDay) => {
    scheduleWorkout({
      date: nextWeekday(day.dayIndex),
      workoutId: day.id,
      title: day.isRest ? 'Rest & Recover' : day.title,
      type: day.isRest ? 'rest' : 'workout',
      completed: false,
      focus: day.isRest ? undefined : day.focus,
    });
  };

  const openEdit = (day: WorkoutDay) => {
    const values: EditValues = {};
    day.exercises.forEach((ex) => {
      values[ex.id] = { sets: ex.plannedSets, reps: ex.plannedReps, rest: ex.plannedRest };
    });
    setEditValues(values);
    setEditDayId(day.id);
  };

  const saveEdit = () => {
    if (!editDay) return;
    const updated: PlannedExercise[] = editDay.exercises.map((ex) => {
      const value = editValues[ex.id] ?? { sets: ex.plannedSets, reps: ex.plannedReps, rest: ex.plannedRest };
      return {
        ...ex,
        plannedSets: Math.max(1, Math.round(Number(value.sets) || ex.plannedSets)),
        plannedReps: value.reps.trim() || ex.plannedReps,
        plannedRest: Math.max(0, Math.round(Number(value.rest) || 0)),
      };
    });
    updateWorkoutDay(editDay.id, updated);
    setEditDayId(null);
  };

  const editDay = editDayId ? plan?.days.find((d) => d.id === editDayId) ?? null : null;
  const replaceDay = replaceTarget ? plan?.days.find((d) => d.id === replaceTarget.dayId) ?? null : null;
  const replaceCurrent = replaceDay?.exercises.find((e) => e.id === replaceTarget?.exerciseId) ?? null;

  const alternatives = (() => {
    if (!replaceCurrent) return [] as Array<{ ex: Exercise; score: number }>;
    const allowedDifficulties = LEVEL_ALLOWED[user?.fitnessLevel ?? 'beginner'];
    const allowedEquipment = getAllowedEquipment(user?.workoutLocation, user?.equipment);
    const term = replaceQuery.trim().toLowerCase();
    return exercises
      .filter((ex) => ex.id !== replaceCurrent.id)
      .filter((ex) => allowedDifficulties.includes(ex.difficulty))
      .filter((ex) => allowedEquipment.has(ex.equipment))
      .filter((ex) => !term || ex.name.toLowerCase().includes(term))
      .map((ex) => ({
        ex,
        score:
          (ex.muscleGroup === replaceCurrent.muscleGroup ? 10 : 0) +
          (ex.secondaryMuscles.includes(replaceCurrent.muscleGroup) ? 4 : 0) +
          (replaceCurrent.alternatives.includes(ex.name) ? 8 : 0),
      }))
      .sort((a, b) => b.score - a.score || a.ex.name.localeCompare(b.ex.name))
      .slice(0, 12);
  })();

  const chooseReplacement = (exercise: Exercise) => {
    if (!replaceTarget || !replaceDay || !replaceCurrent) return;
    const updated: PlannedExercise[] = replaceDay.exercises.map((item) =>
      item.id === replaceCurrent.id
        ? {
            ...exercise,
            id: replaceCurrent.id,
            plannedSets: item.plannedSets,
            plannedReps: item.plannedReps,
            plannedRest: item.plannedRest,
            completed: false,
            skipped: false,
          }
        : item,
    );
    updateWorkoutDay(replaceTarget.dayId, updated);
    toast.success(`${exercise.name} swapped into ${replaceDay.day}'s workout`);
    setReplaceTarget(null);
    setReplaceQuery('');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Training plan"
        title={plan ? plan.title : 'Workout Plan'}
        subtitle={plan
          ? 'Your personalized weekly training split. Open a day to review exercises, track progress and start your session.'
          : 'Build a personalized plan from your goal, fitness level, schedule and available equipment.'}
        action={plan ? (
          <>
            <Link to="/app/exercises" className="btn-outline-lime !py-2.5 text-xs sm:text-sm"><Dumbbell className="h-4 w-4" /> Exercise Library</Link>
            <button onClick={() => setConfirmRegen(true)} className="btn-outline-lime !py-2.5 text-xs sm:text-sm"><RefreshCw className="h-4 w-4" /> Regenerate</button>
          </>
        ) : undefined}
      />

      {isFree && (
        <div className="card-surface mb-6 flex flex-wrap items-center justify-between gap-3 border-lime-400/20 p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400"><Info className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-semibold">You're on the Free plan</p>
              <p className="mt-0.5 text-xs text-gray-400">
                Workout plans are capped at a 3-day split, with {remainingRegens} regeneration{remainingRegens === 1 ? '' : 's'} left this month.
                Upgrade to Pro for up to 7 training days and unlimited regenerations.
              </p>
            </div>
          </div>
          <button onClick={() => requestUpgrade('pro')} className="btn-outline-lime !py-2 !text-xs"><Sparkles className="h-3.5 w-3.5" /> Upgrade to Pro</button>
        </div>
      )}

      {!plan ? (
        <EmptyState
          icon={<Dumbbell className="h-7 w-7" />}
          title="No workout plan yet"
          description="Generate a plan tailored to your goal, fitness level, training days and the equipment you have available."
          action={<button onClick={handleGenerate} className="btn-lime"><Sparkles className="h-4 w-4" /> Generate My Plan</button>}
        />
      ) : (
        <>
          {/* PLAN SUMMARY */}
          <section className="card-surface relative overflow-hidden p-5 sm:p-6">
            <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-lime-400/10 blur-3xl" />
            <div className="relative">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="chip !border-lime-400/30 !text-lime-300">Active plan</span>
                  <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">{plan.title}</h2>
                  <p className="muted mt-1">
                    Created {prettyDate(plan.createdAt.slice(0, 10))} · Personalized for {user?.fullName?.split(' ')[0] ?? 'you'}
                  </p>
                </div>
                <span className="chip shrink-0 self-start !text-lime-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {Object.keys(progress).filter((key) => progress[key] === 'completed').length} exercises done
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <Meta icon={Target} label="Goal" value={goalLabels[plan.goal]} />
                <Meta icon={Signal} label="Level" value={levelLabels[plan.level]} />
                <Meta icon={MapPin} label="Location" value={capitalize(plan.location)} />
                <Meta icon={CalendarDays} label="Schedule" value={`${plan.daysPerWeek} days / week`} />
                <Meta icon={Clock} label="Sessions" value={`${plan.sessionDuration} min`} />
              </div>

              <div className="mt-5 border-t border-white/5 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Target muscle groups</p>
                <div className="flex flex-wrap gap-2">
                  {plan.targetMuscles.length ? plan.targetMuscles.map((muscle) => (
                    <span key={muscle} className="chip !border-lime-400/20 !text-lime-300">{muscle}</span>
                  )) : <span className="muted">Full body</span>}
                </div>
              </div>
            </div>
          </section>

          {/* WEEKLY SCHEDULE */}
          <section className="mt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Weekly Schedule</h2>
              <span className="muted">Monday – Sunday · {plan.daysPerWeek} training days</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {plan.days.map((day) => {
                const isOpen = Boolean(expandedDays[day.id]);
                const completedCount = day.exercises.filter((ex) => progress[keyFor(day.id, ex.id)] === 'completed').length;
                return (
                  <div key={day.id} className="min-w-0">
                    <WorkoutCard day={day} />

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {!day.isRest && (
                        <>
                          <button
                            onClick={() => setExpandedDays((prev) => ({ ...prev, [day.id]: !prev[day.id] }))}
                            className="chip transition hover:border-lime-400/40 hover:text-lime-300"
                          >
                            <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')} />
                            View exercises ({completedCount}/{day.exercises.length})
                          </button>
                          <Link to={`/app/workout/${day.id}`} className="btn-lime !px-3 !py-1.5 !text-xs">
                            <Play className="h-3.5 w-3.5 fill-current" /> Start Workout
                          </Link>
                          <button onClick={() => openEdit(day)} className="btn-outline-lime !px-3 !py-1.5 !text-xs">
                            <Pencil className="h-3.5 w-3.5" /> Edit Workout
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleSchedule(day)}
                        className="chip transition hover:border-lime-400/40 hover:text-lime-300"
                        title={day.isRest ? 'Add rest day to calendar' : 'Add workout to calendar'}
                      >
                        <CalendarPlus className="h-3.5 w-3.5" /> Schedule
                      </button>
                    </div>

                    {!day.isRest && isOpen && (
                      <div className="mt-2 space-y-2 rounded-xl border border-white/5 bg-base-200/60 p-2">
                        {day.exercises.length === 0 && (
                          <p className="muted p-2">No exercises yet. Add some from the Exercise Library.</p>
                        )}
                        {day.exercises.map((ex) => {
                          const key = keyFor(day.id, ex.id);
                          const status = progress[key];
                          const detailsOpen = Boolean(openDetails[key]);
                          return (
                            <div key={ex.id} className="rounded-lg border border-white/5 bg-base-300/40 p-3">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                                    <Dumbbell className="h-3.5 w-3.5 shrink-0 text-lime-400" />
                                    <span className="truncate">{ex.name}</span>
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-400">
                                    <span>{ex.plannedSets} sets × {ex.plannedReps}</span>
                                    <span className="inline-block h-1 w-1 rounded-full bg-gray-600" />
                                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {ex.plannedRest}s rest</span>
                                    <span className="inline-block h-1 w-1 rounded-full bg-gray-600" />
                                    <span className="text-lime-400/80">{ex.muscleGroup}</span>
                                  </div>
                                </div>
                                <div className="flex shrink-0 flex-wrap justify-end gap-1">
                                  {status === 'completed' && <span className="chip !px-2 !py-0.5 !text-[10px] !text-lime-300"><Check className="h-3 w-3" /> Done</span>}
                                  {status === 'skipped' && <span className="chip !px-2 !py-0.5 !text-[10px] !text-orange-300"><Ban className="h-3 w-3" /> Skipped</span>}
                                </div>
                              </div>

                              <div className="mt-2 flex flex-wrap gap-1.5">
                                <button
                                  onClick={() => toggleComplete(key, ex.name)}
                                  className={cn('chip !px-2 !py-1 !text-[10px] transition',
                                    status === 'completed' ? '!border-lime-400/40 !text-lime-300' : 'hover:border-lime-400/40 hover:text-lime-300')}
                                >
                                  <CheckCircle2 className="h-3 w-3" /> {status === 'completed' ? 'Undo' : 'Complete'}
                                </button>
                                <button
                                  onClick={() => toggleSkip(key, ex.name)}
                                  className={cn('chip !px-2 !py-1 !text-[10px] transition',
                                    status === 'skipped' ? '!border-orange-400/40 !text-orange-300' : 'hover:border-orange-400/40 hover:text-orange-300')}
                                >
                                  <SkipForward className="h-3 w-3" /> {status === 'skipped' ? 'Unskip' : 'Skip'}
                                </button>
                                <button
                                  onClick={() => { setReplaceTarget({ dayId: day.id, exerciseId: ex.id }); setReplaceQuery(''); }}
                                  className="chip !px-2 !py-1 !text-[10px] transition hover:border-lime-400/40 hover:text-lime-300"
                                >
                                  <Repeat2 className="h-3 w-3" /> Replace
                                </button>
                                <button
                                  onClick={() => setOpenDetails((prev) => ({ ...prev, [key]: !prev[key] }))}
                                  className="chip !px-2 !py-1 !text-[10px] transition hover:border-lime-400/40 hover:text-lime-300"
                                >
                                  <Info className="h-3 w-3" /> Details
                                </button>
                              </div>

                              {detailsOpen && (
                                <div className="mt-2 space-y-2 border-t border-white/5 pt-2 text-[11px] leading-relaxed text-gray-400">
                                  <p>{ex.description}</p>
                                  <div>
                                    <p className="font-semibold text-gray-300">How to perform</p>
                                    <ol className="ml-4 list-decimal space-y-0.5">
                                      {ex.instructions.map((step, index) => <li key={index}>{step}</li>)}
                                    </ol>
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-300">Tips</p>
                                    <ul className="ml-4 list-disc space-y-0.5">
                                      {ex.tips.map((tip, index) => <li key={index}>{tip}</li>)}
                                    </ul>
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-300">Common mistakes</p>
                                    <ul className="ml-4 list-disc space-y-0.5">
                                      {ex.commonMistakes.map((mistake, index) => <li key={index}>{mistake}</li>)}
                                    </ul>
                                  </div>
                                  <p>{ex.equipment} · {ex.difficulty} · {ex.caloriesPerMinute} kcal/min</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* REGENERATE CONFIRMATION */}
      <ConfirmDialog
        open={confirmRegen}
        onClose={() => setConfirmRegen(false)}
        onConfirm={handleRegenerate}
        title="Regenerate your plan?"
        message="This builds a fresh weekly split with new exercise selections. Your completion and skip marks will be cleared."
        confirmLabel="Regenerate plan"
      />

      {/* REPLACE EXERCISE */}
      <Modal
        open={Boolean(replaceTarget)}
        onClose={() => { setReplaceTarget(null); setReplaceQuery(''); }}
        title={replaceCurrent ? `Replace ${replaceCurrent.name}` : 'Replace exercise'}
        size="lg"
      >
        <p className="muted mb-4">
          Pick a compatible alternative based on your equipment and fitness level. Your sets, reps and rest will be kept.
        </p>
        <input
          className="input-dark mb-4"
          placeholder="Search alternatives by name..."
          value={replaceQuery}
          onChange={(event) => setReplaceQuery(event.target.value)}
          aria-label="Search alternative exercises"
        />
        {alternatives.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {alternatives.map(({ ex }) => (
              <button
                key={ex.id}
                onClick={() => chooseReplacement(ex)}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-white/5 bg-base-300/40 p-3 text-left transition hover:border-lime-400/40 hover:bg-lime-400/5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400"><Dumbbell className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{ex.name}</span>
                  <span className="block text-[11px] text-gray-400">{ex.muscleGroup} · {ex.equipment} · {ex.difficulty}</span>
                </span>
                <Repeat2 className="h-4 w-4 shrink-0 text-lime-400" />
              </button>
            ))}
          </div>
        ) : (
          <EmptyState title="No alternatives found" description="Try a different search term or review your equipment settings." />
        )}
      </Modal>

      {/* EDIT WORKOUT */}
      <Modal open={Boolean(editDay)} onClose={() => setEditDayId(null)} title={`Edit ${editDay?.title ?? 'workout'}`} size="lg">
        <p className="muted mb-4">Fine-tune the sets, reps and rest for each exercise in this session.</p>
        <div className="space-y-2">
          {editDay?.exercises.map((ex) => {
            const value = editValues[ex.id] ?? { sets: ex.plannedSets, reps: ex.plannedReps, rest: ex.plannedRest };
            return (
              <div key={ex.id} className="rounded-xl border border-white/5 bg-base-300/40 p-3">
                <p className="mb-2 truncate text-sm font-semibold">{ex.name}</p>
                <div className="grid grid-cols-3 gap-2">
                  <label className="block min-w-0">
                    <span className="mb-1 block text-[11px] text-gray-400">Sets</span>
                    <input
                      type="number" min={1} max={12} className="input-dark !px-2 !py-2"
                      value={value.sets}
                      onChange={(event) => setEditValues((prev) => ({ ...prev, [ex.id]: { ...value, sets: Number(event.target.value) } }))}
                    />
                  </label>
                  <label className="block min-w-0">
                    <span className="mb-1 block text-[11px] text-gray-400">Reps</span>
                    <input
                      className="input-dark !px-2 !py-2"
                      value={value.reps}
                      onChange={(event) => setEditValues((prev) => ({ ...prev, [ex.id]: { ...value, reps: event.target.value } }))}
                    />
                  </label>
                  <label className="block min-w-0">
                    <span className="mb-1 block text-[11px] text-gray-400">Rest (s)</span>
                    <input
                      type="number" min={0} max={600} className="input-dark !px-2 !py-2"
                      value={value.rest}
                      onChange={(event) => setEditValues((prev) => ({ ...prev, [ex.id]: { ...value, rest: Number(event.target.value) } }))}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={() => setEditDayId(null)} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5">Cancel</button>
          <button onClick={saveEdit} className="btn-lime"><Check className="h-4 w-4" /> Save changes</button>
        </div>
      </Modal>
    </div>
  );
}
