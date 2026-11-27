import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronRight, Clock, Dumbbell,
  Flame, ListChecks, Pause, Play, RotateCcw, SkipForward, Sparkles, Trophy, X,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { WorkoutTimer } from '@/components/workout/WorkoutTimer';
import { SmartImage } from '@/components/common/SmartImage';
import { EmptyState } from '@/components/common/EmptyState';
import { estimateCalories, cn } from '@/lib/utils';
import type { WorkoutLog } from '@/types';

type Phase = 'intro' | 'active' | 'rest' | 'paused' | 'summary';

export function WorkoutModePage() {
  const { dayId } = useParams();
  const navigate = useNavigate();
  const { state, user, logWorkout } = useApp();
  const day = useMemo(() => state.workoutPlan?.days.find((d) => d.id === dayId) ?? null, [state.workoutPlan, dayId]);

  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [setNumber, setSetNumber] = useState(1);

  const exercises = day?.exercises ?? [];
  const current = exercises[index];
  const total = exercises.length;
  const doneCount = completed.length;
  const progress = total ? Math.round(((index + (phase === 'summary' ? 1 : 0)) / total) * 100) : 0;

  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const minutes = Math.max(1, Math.round(elapsed / 60));

  const nextExercise = () => {
    if (index + 1 < total) {
      setIndex((i) => i + 1);
      setSetNumber(1);
      setPhase('active');
    } else {
      finish();
    }
  };

  const finish = () => {
    if (!day || !user) return;
    const log: WorkoutLog = {
      id: `log_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      name: day.title,
      durationMinutes: minutes,
      exercisesCompleted: completed.length,
      totalExercises: total,
      totalSets: completed.length * (current?.plannedSets ?? 3),
      calories: estimateCalories(minutes, user.fitnessLevel),
      focus: String(day.focus),
      exerciseNames: exercises.filter((e) => completed.includes(e.id)).map((e) => e.name),
      status: 'completed',
    };
    logWorkout(log);
    setPhase('summary');
  };

  if (!day) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <EmptyState icon={<Dumbbell className="h-7 w-7" />} title="Workout not found" description="This session is no longer in your plan. Generate a new plan to get started." action={<Link to="/app/plan" className="btn-lime">Back to plan</Link>} />
      </div>
    );
  }

  if (day.isRest || total === 0) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <div className="card-surface max-w-lg p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-400/10 text-sky-400"><Sparkles className="h-8 w-8" /></div>
          <h1 className="mt-5 font-display text-2xl font-bold">Today is a rest day</h1>
          <p className="mt-2 text-sm text-gray-400">Recovery is part of the program. Take a walk, stretch gently and come back stronger tomorrow.</p>
          <Link to="/app/plan" className="btn-lime mt-6">Back to my plan</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-base-100">
      {/* TOP BAR */}
      <div className="sticky top-0 z-10 border-b border-white/5 bg-base-100/90 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <button onClick={() => { if (phase === 'summary' || phase === 'intro') navigate('/app/plan'); else setPhase('paused'); }} className="rounded-xl border border-white/10 p-2 text-gray-300 transition hover:border-lime-400/40 hover:text-lime-400" aria-label="Back">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold sm:text-base">{day.title}</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-lime-400 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="hidden items-center gap-4 sm:flex">
            <span className="flex items-center gap-1.5 text-sm text-gray-400"><Clock className="h-4 w-4" />{formatTime(elapsed)}</span>
            <span className="flex items-center gap-1.5 text-sm text-gray-400"><Flame className="h-4 w-4 text-orange-400" />{estimateCalories(Math.max(1, Math.round(elapsed / 60)), user?.fitnessLevel ?? 'beginner')} kcal</span>
            <span className="chip !text-lime-400">{doneCount}/{total} done</span>
          </div>
          <button onClick={() => setPhase((p) => p === 'paused' ? 'active' : 'paused')} disabled={phase === 'intro' || phase === 'summary'} className="rounded-xl border border-white/10 p-2 text-gray-300 transition hover:border-lime-400/40 hover:text-lime-400 disabled:opacity-30" aria-label={phase === 'paused' ? 'Resume' : 'Pause'}>
            {phase === 'paused' ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* INTRO */}
      {phase === 'intro' && (
        <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-3xl animate-slide-up">
            <div className="relative mb-6 h-52 overflow-hidden rounded-2xl sm:h-64">
              <SmartImage src={current.image} alt={day.title} className="h-full w-full" overlay />
              <div className="absolute inset-0 flex flex-col justify-end p-6">
                <span className="mb-2 w-fit rounded-full bg-lime-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-base-100">{day.day} · {day.difficulty}</span>
                <h1 className="font-display text-2xl font-extrabold sm:text-4xl">{day.title}</h1>
              </div>
            </div>
            <div className="card-surface p-5 sm:p-6">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-white/[.03] p-3"><p className="font-display text-xl font-bold">{total}</p><p className="text-xs text-gray-500">Exercises</p></div>
                <div className="rounded-xl bg-white/[.03] p-3"><p className="font-display text-xl font-bold">{day.duration}</p><p className="text-xs text-gray-500">Minutes</p></div>
                <div className="rounded-xl bg-white/[.03] p-3"><p className="font-display text-xl font-bold">{day.focus}</p><p className="text-xs text-gray-500">Focus</p></div>
              </div>
              <div className="mt-5 space-y-2">
                {exercises.map((ex, i) => (
                  <div key={ex.id} className="flex items-center gap-3 rounded-xl bg-white/[.02] p-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-xs font-bold text-lime-400">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-sm">{ex.name}</span>
                    <span className="shrink-0 text-xs text-gray-500">{ex.plannedSets} × {ex.plannedReps}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => setPhase('active')} className="btn-lime mt-6 w-full !py-3.5">Start Workout <Play className="h-4 w-4 fill-current" /></button>
              <p className="mt-3 text-center text-xs text-gray-500">Take your time. Proper form matters more than speed.</p>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE */}
      {phase === 'active' && current && (
        <div className="flex flex-1 items-start justify-center p-4 py-8 sm:p-8">
          <div className="w-full max-w-5xl animate-fade-in">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="overflow-hidden rounded-2xl">
                <SmartImage src={current.image} alt={current.name} className="h-64 w-full sm:h-[420px]" overlay />
                <div className="bg-base-200 p-4">
                  <div className="flex items-center gap-2 text-xs text-gray-400"><span className="chip !text-lime-400">{current.muscleGroup}</span><span className="chip">{current.equipment}</span><span className="chip">{current.difficulty}</span></div>
                  <p className="mt-3 text-sm leading-relaxed text-gray-400">{current.description}</p>
                </div>
              </div>
              <div className="flex flex-col">
                <div className="card-surface flex-1 p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="text-xs font-semibold uppercase tracking-wide text-lime-400">Exercise {index + 1} of {total}</p><h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">{current.name}</h1></div>
                    <span className="chip shrink-0">{current.type}</span>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-lime-400/10 p-3 text-center"><p className="text-[11px] text-gray-400">Sets</p><p className="font-display text-xl font-bold text-lime-400">{current.plannedSets}</p></div>
                    <div className="rounded-xl bg-sky-400/10 p-3 text-center"><p className="text-[11px] text-gray-400">Reps</p><p className="font-display text-lg font-bold text-sky-400">{current.plannedReps}</p></div>
                    <div className="rounded-xl bg-orange-400/10 p-3 text-center"><p className="text-[11px] text-gray-400">Rest</p><p className="font-display text-xl font-bold text-orange-400">{current.plannedRest}s</p></div>
                  </div>
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs"><span className="text-gray-400">Set progress</span><span className="font-medium">Set {setNumber} of {current.plannedSets}</span></div>
                    <div className="mt-2 flex gap-1.5">
                      {Array.from({ length: current.plannedSets }).map((_, i) => (
                        <button key={i} onClick={() => setSetNumber(i + 1)} className={cn('h-2.5 flex-1 rounded-full transition', i < setNumber ? 'bg-lime-400' : 'bg-white/10 hover:bg-white/20')} aria-label={`Set ${i + 1}`} />
                      ))}
                    </div>
                  </div>
                  <div className="mt-6">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">How to perform</p>
                    <ol className="space-y-2">
                      {current.instructions.slice(0, 4).map((step, i) => <li key={i} className="flex gap-2.5 text-sm text-gray-300"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime-400/15 text-[10px] font-bold text-lime-400">{i + 1}</span>{step}</li>)}
                    </ol>
                  </div>
                  <div className="mt-5 rounded-xl border border-lime-400/15 bg-lime-400/5 p-3 text-xs text-gray-300"><Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-lime-400" />{current.tips[0]}</div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button onClick={() => { setSkipped((s) => [...s, current.id]); nextExercise(); }} className="btn-outline-lime !py-3 !text-xs"><SkipForward className="h-4 w-4" /> Skip</button>
                  <button
                    onClick={() => {
                      setCompleted((c) => [...c, current.id]);
                      if (current.plannedRest > 0) setPhase('rest');
                      else nextExercise();
                    }}
                    className="btn-lime !py-3 !text-xs"
                  ><Check className="h-4 w-4" /> Complete exercise</button>
                </div>
                <button onClick={finish} className="mt-2 w-full rounded-xl border border-white/10 py-2.5 text-xs font-medium text-gray-400 transition hover:border-error/40 hover:text-error">Finish workout early</button>
              </div>
            </div>

            {/* EXERCISE TRACKER */}
            <div className="card-surface mt-5 p-4">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500"><ListChecks className="h-3.5 w-3.5" /> Exercise tracker</p>
              <div className="flex flex-wrap gap-2">
                {exercises.map((ex, i) => (
                  <div key={ex.id} className={cn('flex items-center gap-2 rounded-lg border px-3 py-2 text-xs', i === index ? 'border-lime-400/50 bg-lime-400/10 text-lime-400' : completed.includes(ex.id) ? 'border-emerald-400/30 bg-emerald-400/5 text-emerald-400' : skipped.includes(ex.id) ? 'border-white/5 text-gray-600 line-through' : 'border-white/5 text-gray-400')}>
                    <span className="font-bold">{i + 1}</span><span className="max-w-[120px] truncate">{ex.name}</span>
                    {completed.includes(ex.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REST */}
      {phase === 'rest' && current && (
        <div className="flex flex-1 items-center justify-center p-4">
          <div className="w-full max-w-md animate-slide-up text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-lime-400">Nice work!</p>
            <h2 className="mt-2 font-display text-2xl font-bold">Rest & recover</h2>
            <p className="mt-1 text-sm text-gray-400">Up next: <span className="font-medium text-white">{exercises[index + 1]?.name ?? 'Workout summary'}</span></p>
            <div className="card-surface mt-6 p-6">
              <WorkoutTimer key={current.id} seconds={current.plannedRest} label="Rest time" onComplete={() => { setPhase('active'); nextExercise(); }} />
              <button onClick={() => { setPhase('active'); nextExercise(); }} className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-semibold text-gray-400 hover:text-white"><SkipForward className="h-4 w-4" /> Skip rest</button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSED */}
      {phase === 'paused' && (
        <div className="flex flex-1 items-center justify-center p-4">
          <div className="card-surface w-full max-w-md animate-scale-in p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-400/10 text-lime-400"><Pause className="h-8 w-8" /></div>
            <h2 className="mt-5 font-display text-2xl font-bold">Workout paused</h2>
            <p className="mt-2 text-sm text-gray-400">Take a breath. Your progress is saved right where you left it.</p>
            <div className="mt-6 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white/[.03] p-3"><p className="font-display text-lg font-bold">{doneCount}</p><p className="text-[10px] text-gray-500">Done</p></div>
              <div className="rounded-xl bg-white/[.03] p-3"><p className="font-display text-lg font-bold">{formatTime(elapsed)}</p><p className="text-[10px] text-gray-500">Elapsed</p></div>
              <div className="rounded-xl bg-white/[.03] p-3"><p className="font-display text-lg font-bold">{progress}%</p><p className="text-[10px] text-gray-500">Progress</p></div>
            </div>
            <button onClick={() => setPhase('active')} className="btn-lime mt-6 w-full"><Play className="h-4 w-4 fill-current" /> Resume workout</button>
            <button onClick={() => { finish(); }} className="mt-3 w-full text-sm text-gray-400 hover:text-error">Finish & save workout</button>
          </div>
        </div>
      )}

      {/* SUMMARY */}
      {phase === 'summary' && (
        <div className="flex flex-1 items-center justify-center p-4 py-10">
          <div className="w-full max-w-xl animate-slide-up text-center">
            <div className="mx-auto flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-lime-400 text-base-100 shadow-glow"><Trophy className="h-10 w-10" /></div>
            <h1 className="mt-6 font-display text-3xl font-extrabold sm:text-4xl">Workout Complete! 🎉</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-400">You showed up and put in the work. That's what champions do. Every session is a step toward your goal.</p>
            <div className="card-surface mt-8 p-6 text-left">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Clock, label: 'Duration', value: `${minutes} min`, color: 'text-sky-400' },
                  { icon: CheckCircle2, label: 'Completed', value: `${doneCount}/${total}`, color: 'text-lime-400' },
                  { icon: Flame, label: 'Calories', value: `${estimateCalories(minutes, user?.fitnessLevel ?? 'beginner')}`, color: 'text-orange-400' },
                  { icon: Dumbbell, label: 'Total sets', value: `${doneCount * (current?.plannedSets ?? 3)}`, color: 'text-violet-400' },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="rounded-xl bg-white/[.03] p-3 text-center"><Icon className={`mx-auto h-5 w-5 ${color}`} /><p className="mt-2 font-display text-lg font-bold">{value}</p><p className="text-[10px] text-gray-500">{label}</p></div>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-lime-400/20 bg-lime-400/5 p-4 text-center text-sm text-lime-300">
                <Sparkles className="mr-1.5 inline h-4 w-4" /> Achievement unlocked: <strong>Workout Warrior</strong> — keep the streak going!
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button onClick={() => navigate('/app')} className="btn-lime"><ArrowRight className="h-4 w-4" /> Back to Dashboard</button>
              <button onClick={() => navigate('/app/history')} className="btn-outline-lime">View History <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE STICKY CONTROLS */}
      {(phase === 'active' || phase === 'rest') && (
        <div className="sticky bottom-0 z-10 flex gap-2 border-t border-white/5 bg-base-100/95 px-4 py-3 backdrop-blur sm:hidden">
          <button onClick={() => setPhase('paused')} className="btn-outline-lime flex-1 !py-2.5 !text-xs"><Pause className="h-4 w-4" /> Pause</button>
          <button onClick={() => { if (phase === 'rest') { setPhase('active'); nextExercise(); } else { setCompleted((c) => [...c, current.id]); if (current.plannedRest > 0) setPhase('rest'); else nextExercise(); } }} className="btn-lime flex-1 !py-2.5 !text-xs"><Check className="h-4 w-4" /> {phase === 'rest' ? 'Skip rest' : 'Complete'}</button>
          <button onClick={() => { setSkipped((s) => [...s, current.id]); nextExercise(); }} className="rounded-xl border border-white/10 px-3 text-gray-400" aria-label="Skip"><SkipForward className="h-4 w-4" /></button>
        </div>
      )}

      <button onClick={() => navigate('/app/plan')} className="sr-only"><X className="h-4 w-4" /> Exit workout</button>
      <button onClick={() => { setIndex(0); setCompleted([]); setSkipped([]); setElapsed(0); setSetNumber(1); setPhase('intro'); }} className="sr-only"><RotateCcw className="h-4 w-4" /> Restart</button>
    </div>
  );
}
