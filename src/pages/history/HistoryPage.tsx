import { useMemo, useState } from 'react';
import {
  Activity, CalendarDays, CheckCircle2, ChevronDown, ChevronUp, Clock,
  Dumbbell, Flame, ListFilter, Search, Trophy, X,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { FormInput, FormSelect } from '@/components/common/FormInput';
import { EmptyState } from '@/components/common/EmptyState';
import { prettyDate } from '@/lib/utils';
import { canAccess, historyLimit } from '@/lib/access';
import { useUpgrade } from '@/store/UpgradeContext';
import type { WorkoutLog } from '@/types';

type RangeFilter = 'all' | '7' | '30';
type DurationFilter = 'all' | 'short' | 'medium' | 'long';

export function HistoryPage() {
  const { state } = useApp();
  const { requestUpgrade } = useUpgrade();
  const isFree = !canAccess(state, 'advancedAnalytics');
  const [range, setRange] = useState<RangeFilter>('all');
  const [focus, setFocus] = useState('all');
  const [duration, setDuration] = useState<DurationFilter>('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const completed = useMemo(
    () => state.workoutHistory.filter((w) => w.status === 'completed'),
    [state.workoutHistory],
  );

  const capped = isFree ? completed.slice(0, historyLimit(state)) : completed;

  const focusOptions = useMemo(() => {
    const values = new Set(capped.map((w) => w.focus).filter(Boolean));
    return [...values].sort().map((value) => ({ value, label: value }));
  }, [capped]);

  const filtered = useMemo(() => {
    const now = new Date();
    const term = search.trim().toLowerCase();
    return capped.filter((w) => {
      if (range !== 'all') {
        const date = new Date(`${w.date}T00:00:00`);
        const diff = (now.getTime() - date.getTime()) / 86400000;
        if (diff < 0 || diff >= Number(range)) return false;
      }
      if (focus !== 'all' && w.focus !== focus) return false;
      if (duration === 'short' && w.durationMinutes >= 30) return false;
      if (duration === 'medium' && (w.durationMinutes < 30 || w.durationMinutes > 60)) return false;
      if (duration === 'long' && w.durationMinutes <= 60) return false;
      if (term && !`${w.name} ${w.focus} ${w.exerciseNames.join(' ')}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [capped, range, focus, duration, search]);

  const records = useMemo(() => {
    const safe = completed.length ? completed : [{ durationMinutes: 0, calories: 0, exercisesCompleted: 0 } as WorkoutLog];
    return {
      longest: Math.max(...safe.map((w) => w.durationMinutes)),
      mostCalories: Math.max(...safe.map((w) => w.calories)),
      mostExercises: Math.max(...safe.map((w) => w.exercisesCompleted)),
      totalWorkouts: completed.length,
      totalMinutes: completed.reduce((sum, w) => sum + w.durationMinutes, 0),
    };
  }, [completed]);

  const clearFilters = () => {
    setRange('all');
    setFocus('all');
    setDuration('all');
    setSearch('');
  };
  const hasFilters = range !== 'all' || focus !== 'all' || duration !== 'all' || search.trim() !== '';

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Your training log"
        title="Workout History"
        subtitle="Look back at every session you have completed and celebrate how far you have come."
        action={<span className="chip"><CheckCircle2 className="h-4 w-4 text-lime-400" /> {completed.length} completed sessions</span>}
      />

      {isFree && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-4">
          <p className="text-xs text-gray-300">Free accounts can review the 7 most recent workouts. Upgrade to Pro for your complete training history.</p>
          <button onClick={() => requestUpgrade('pro')} className="btn-lime !py-2 !text-xs">Unlock full history</button>
        </div>
      )}

      {/* PERSONAL RECORDS */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-lime-400" />
          <h2 className="font-display text-lg font-bold">Personal Records</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          <StatCard label="Longest Workout" value={records.longest} unit="min" icon={Clock} accent="lime" />
          <StatCard label="Most Calories" value={records.mostCalories} unit="kcal" icon={Flame} accent="orange" />
          <StatCard label="Most Exercises" value={records.mostExercises} icon={Dumbbell} accent="purple" />
          <StatCard label="Total Workouts" value={records.totalWorkouts} icon={Activity} accent="blue" />
          <StatCard label="Total Minutes" value={records.totalMinutes.toLocaleString()} icon={CalendarDays} accent="lime" />
        </div>
      </section>

      {/* FILTERS */}
      <div className="card-surface mt-6 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListFilter className="h-4 w-4 text-lime-400" />
            <h2 className="font-display text-base font-bold">Filters</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">
              Showing <strong className="text-white">{filtered.length}</strong> of {completed.length}
            </span>
            {hasFilters && (
              <button onClick={clearFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-lime-400 hover:underline">
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FormSelect
            label="Date range"
            value={range}
            onChange={(e) => setRange(e.target.value as RangeFilter)}
            options={[
              { value: 'all', label: 'All time' },
              { value: '7', label: 'Last 7 days' },
              { value: '30', label: 'Last 30 days' },
            ]}
          />
          <FormSelect
            label="Workout focus"
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            options={[{ value: 'all', label: 'All focuses' }, ...focusOptions]}
          />
          <FormSelect
            label="Duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value as DurationFilter)}
            options={[
              { value: 'all', label: 'Any duration' },
              { value: 'short', label: 'Under 30 min' },
              { value: 'medium', label: '30–60 min' },
              { value: 'long', label: '60+ min' },
            ]}
          />
          <FormInput
            label="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, focus or exercise"
            icon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {/* WORKOUT LIST */}
      <div className="mt-6">
        {filtered.length ? (
          <div className="space-y-3">
            {filtered.map((workout) => {
              const isOpen = expandedId === workout.id;
              return (
                <div key={workout.id} className="card-surface overflow-hidden">
                  <button
                    onClick={() => setExpandedId(isOpen ? null : workout.id)}
                    className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-white/[.02] sm:gap-4"
                    aria-expanded={isOpen}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400 sm:h-11 sm:w-11">
                      <Dumbbell className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold sm:text-base">{workout.name}</p>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {prettyDate(workout.date)} · {workout.focus}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {workout.exerciseNames.slice(0, 3).map((name, i) => (
                          <span key={`${name}-${i}`} className="chip !px-2 !py-0.5 !text-[10px]">{name}</span>
                        ))}
                        {workout.exerciseNames.length > 3 && (
                          <span className="chip !px-2 !py-0.5 !text-[10px]">+{workout.exerciseNames.length - 3} more</span>
                        )}
                      </div>
                    </div>
                    <div className="hidden shrink-0 items-center gap-5 text-right sm:flex">
                      <div>
                        <p className="text-sm font-semibold">{workout.durationMinutes} min</p>
                        <p className="text-[11px] text-gray-500">duration</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-orange-400">{workout.calories}</p>
                        <p className="text-[11px] text-gray-500">kcal</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-lime-400">
                      {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="animate-fade-in border-t border-white/5 bg-white/[.02] p-4 sm:p-5">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <Detail label="Date" value={prettyDate(workout.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} />
                        <Detail label="Duration" value={`${workout.durationMinutes} minutes`} />
                        <Detail label="Calories" value={`${workout.calories} kcal`} />
                        <Detail label="Focus" value={workout.focus} />
                        <Detail label="Exercises" value={`${workout.exercisesCompleted} / ${workout.totalExercises} completed`} />
                        <Detail label="Total sets" value={String(workout.totalSets)} />
                        <Detail label="Status" value="Completed" />
                        <Detail label="Session" value={workout.name} />
                      </div>
                      <div className="mt-4">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Exercises performed</p>
                        {workout.exerciseNames.length ? (
                          <ol className="grid gap-2 sm:grid-cols-2">
                            {workout.exerciseNames.map((name, i) => (
                              <li key={`${name}-${i}`} className="flex items-center gap-2 rounded-lg bg-base-300/50 px-3 py-2 text-sm">
                                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-lime-400/10 text-[10px] font-bold text-lime-400">{i + 1}</span>
                                <span className="truncate">{name}</span>
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <p className="text-xs text-gray-500">No exercise details were recorded for this session.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<ListFilter className="h-7 w-7" />}
            title={completed.length ? 'No workouts match your filters' : 'No completed workouts yet'}
            description={completed.length ? 'Try widening the date range, duration or search term.' : 'Finish a workout and it will appear here with all of its details.'}
            action={hasFilters ? <button onClick={clearFilters} className="btn-outline-lime">Clear filters</button> : undefined}
          />
        )}
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-base-300/40 p-3">
      <p className="text-[10px] uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold" title={value}>{value}</p>
    </div>
  );
}
