import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle, Clock, Crown, Dumbbell, Flame, Lightbulb, ListChecks, Plus, Repeat2,
  Search, SearchX, X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '@/store/AppContext';
import { useUpgrade } from '@/store/UpgradeContext';
import { canAccess, libraryLimit } from '@/lib/access';
import { UpgradeGate } from '@/components/subscription/UpgradeGate';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { FormInput, FormSelect } from '@/components/common/FormInput';
import { SmartImage } from '@/components/common/SmartImage';
import { ExerciseCard } from '@/components/workout/ExerciseCard';
import { exercises, muscleGroups } from '@/data/exercises';
import type { Difficulty, Equipment, Exercise, ExerciseType, PlannedExercise } from '@/types';

const equipmentOptions: Equipment[] = [
  'Bodyweight', 'Dumbbells', 'Barbell', 'Kettlebell', 'Resistance Band',
  'Machine', 'Pull-up Bar', 'Yoga Mat', 'Jump Rope',
];
const difficultyOptions: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];
const typeOptions: ExerciseType[] = ['Strength', 'Cardio', 'Flexibility', 'Core', 'Mobility'];
const difficultyOrder: Record<Difficulty, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 };

interface ActiveFilter {
  key: string;
  label: string;
  clear: () => void;
}

export function ExerciseLibraryPage() {
  const { state, updateWorkoutDay } = useApp();
  const { requestUpgrade } = useUpgrade();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') ?? '';

  const [query, setQuery] = useState(queryParam);
  const [muscle, setMuscle] = useState('');
  const [equipment, setEquipment] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [workoutType, setWorkoutType] = useState('');
  const [sort, setSort] = useState('name');
  const [selected, setSelected] = useState<Exercise | null>(null);

  // Prefill (and keep in sync) the search box with the ?q= URL parameter.
  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = exercises.filter((ex) => {
      if (term && !`${ex.name} ${ex.muscleGroup} ${ex.equipment} ${ex.type} ${ex.description}`.toLowerCase().includes(term)) return false;
      if (muscle && ex.muscleGroup !== muscle && !ex.secondaryMuscles.includes(muscle as Exercise['muscleGroup'])) return false;
      if (equipment && ex.equipment !== equipment) return false;
      if (difficulty && ex.difficulty !== difficulty) return false;
      if (workoutType && ex.type !== workoutType) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (sort === 'difficulty') return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty] || a.name.localeCompare(b.name);
      if (sort === 'calories') return b.caloriesPerMinute - a.caloriesPerMinute || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
  }, [query, muscle, equipment, difficulty, workoutType, sort]);

  const isFree = !canAccess(state, 'fullLibrary');
  const limit = libraryLimit(state);
  // Free accounts only get the first 12 exercises of the full library.
  const visible = isFree ? filtered.slice(0, limit) : filtered;
  const selectedIndex = selected ? exercises.findIndex((ex) => ex.id === selected.id) : -1;
  const selectedLocked = isFree && selectedIndex >= limit;

  const clearAllFilters = () => {
    setQuery('');
    setMuscle('');
    setEquipment('');
    setDifficulty('');
    setWorkoutType('');
    setSort('name');
    setSearchParams({});
  };

  const searchFor = (name: string) => {
    setQuery(name);
    setSearchParams({ q: name });
    setSelected(null);
  };

  const addToWorkout = (exercise: Exercise) => {
    const plan = state.workoutPlan;
    if (!plan) {
      toast.error('Generate a workout plan first before adding exercises.');
      return;
    }
    const firstWorkout = plan.days.find((day) => !day.isRest) ?? plan.days[0];
    if (!firstWorkout) {
      toast.error('Your plan has no workout day to add this exercise to.');
      return;
    }
    if (firstWorkout.exercises.some((item) => item.id === exercise.id)) {
      toast(`${exercise.name} is already in ${firstWorkout.day}'s workout.`);
      setSelected(null);
      return;
    }
    const planned: PlannedExercise = {
      ...exercise,
      plannedSets: exercise.sets,
      plannedReps: exercise.reps,
      plannedRest: exercise.restSeconds,
    };
    updateWorkoutDay(firstWorkout.id, [...firstWorkout.exercises, planned]);
    toast.success(`${exercise.name} added to ${firstWorkout.day}'s workout`);
    setSelected(null);
  };

  const activeFilters: ActiveFilter[] = [];
  if (query.trim()) activeFilters.push({ key: 'q', label: `Search: ${query.trim()}`, clear: () => { setQuery(''); setSearchParams({}); } });
  if (muscle) activeFilters.push({ key: 'muscle', label: `Muscle: ${muscle}`, clear: () => setMuscle('') });
  if (equipment) activeFilters.push({ key: 'equipment', label: `Equipment: ${equipment}`, clear: () => setEquipment('') });
  if (difficulty) activeFilters.push({ key: 'difficulty', label: `Level: ${difficulty}`, clear: () => setDifficulty('') });
  if (workoutType) activeFilters.push({ key: 'type', label: `Type: ${workoutType}`, clear: () => setWorkoutType('') });

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Move smarter"
        title="Exercise Library"
        subtitle={`Explore ${exercises.length} exercises with instructions, tips and alternatives. Filter by muscle, equipment and more.`}
        action={<Link to="/app/plan" className="btn-outline-lime !py-2.5 text-xs sm:text-sm"><Dumbbell className="h-4 w-4" /> My Plan</Link>}
      />

      {/* FILTER BAR */}
      <section className="card-surface p-4 sm:p-5">
        <FormInput
          label="Search exercises"
          placeholder="Search by name, muscle or equipment..."
          icon={<Search className="h-4 w-4" />}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <FormSelect
            label="Muscle Group"
            placeholder="All muscle groups"
            options={muscleGroups.map((item) => ({ value: item, label: item }))}
            value={muscle}
            onChange={(event) => setMuscle(event.target.value)}
          />
          <FormSelect
            label="Equipment"
            placeholder="All equipment"
            options={equipmentOptions.map((item) => ({ value: item, label: item }))}
            value={equipment}
            onChange={(event) => setEquipment(event.target.value)}
          />
          <FormSelect
            label="Difficulty"
            placeholder="All levels"
            options={difficultyOptions.map((item) => ({ value: item, label: item }))}
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
          />
          <FormSelect
            label="Workout Type"
            placeholder="All types"
            options={typeOptions.map((item) => ({ value: item, label: item }))}
            value={workoutType}
            onChange={(event) => setWorkoutType(event.target.value)}
          />
          <FormSelect
            label="Sort By"
            placeholder="Name A–Z"
            options={[
              { value: 'name', label: 'Name A–Z' },
              { value: 'difficulty', label: 'Difficulty (easy → hard)' },
              { value: 'calories', label: 'Calories (high → low)' },
            ]}
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">
          <p className="text-sm text-gray-400">
            Showing <span className="font-semibold text-lime-400">{visible.length}</span> of {exercises.length} exercises
          </p>
          <button onClick={clearAllFilters} className="btn-outline-lime !px-3 !py-2 !text-xs"><X className="h-3.5 w-3.5" /> Clear all filters</button>
        </div>

        {activeFilters.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500">Active:</span>
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                onClick={filter.clear}
                className="chip !text-lime-300 transition hover:border-lime-400/40"
                title={`Remove ${filter.label} filter`}
              >
                {filter.label} <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}
      </section>

      {isFree && (
        <div className="card-surface mt-6 flex flex-wrap items-center justify-between gap-3 border-lime-400/20 p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400"><Crown className="h-4 w-4" /></span>
            <p className="text-xs leading-relaxed text-gray-300 sm:text-sm">
              Showing <span className="font-semibold text-lime-400">{visible.length}</span> of {filtered.length} exercises — Upgrade to Pro for the full {exercises.length}-exercise library
            </p>
          </div>
          <button onClick={() => requestUpgrade('pro')} className="btn-outline-lime !py-2 !text-xs"><Crown className="h-3.5 w-3.5" /> Upgrade to Pro</button>
        </div>
      )}

      {/* RESULTS */}
      {visible.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((exercise) => (
            <div key={exercise.id} className="min-w-0">
              <ExerciseCard exercise={exercise} onClick={() => setSelected(exercise)} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={<SearchX className="h-7 w-7" />}
            title="No exercises found"
            description="We couldn't match those filters. Try a different search term or clear a few filters."
            action={<button onClick={clearAllFilters} className="btn-outline-lime"><X className="h-4 w-4" /> Clear all filters</button>}
          />
        </div>
      )}

      {/* EXERCISE DETAILS */}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? 'Exercise details'} size="lg">
        {selected && selectedLocked ? (
          <UpgradeGate feature="fullLibrary" />
        ) : selected && (
          <div className="min-w-0">
            <SmartImage src={selected.image} alt={selected.name} className="h-52 w-full rounded-xl sm:h-64" overlay />
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip !border-lime-400/30 !text-lime-300">{selected.muscleGroup}</span>
              <span className="chip">{selected.equipment}</span>
              <span className="chip">{selected.difficulty}</span>
              <span className="chip">{selected.type}</span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-gray-300">{selected.description}</p>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl bg-base-300/50 p-3 text-center">
                <Dumbbell className="mx-auto h-4 w-4 text-lime-400" />
                <p className="mt-1 text-[11px] text-gray-400">Sets</p>
                <p className="font-display text-lg font-bold">{selected.sets}</p>
              </div>
              <div className="rounded-xl bg-base-300/50 p-3 text-center">
                <Repeat2 className="mx-auto h-4 w-4 text-lime-400" />
                <p className="mt-1 text-[11px] text-gray-400">Reps</p>
                <p className="font-display text-lg font-bold">{selected.reps}</p>
              </div>
              <div className="rounded-xl bg-base-300/50 p-3 text-center">
                <Clock className="mx-auto h-4 w-4 text-lime-400" />
                <p className="mt-1 text-[11px] text-gray-400">Rest</p>
                <p className="font-display text-lg font-bold">{selected.restSeconds}s</p>
              </div>
              <div className="rounded-xl bg-base-300/50 p-3 text-center">
                <Flame className="mx-auto h-4 w-4 text-orange-400" />
                <p className="mt-1 text-[11px] text-gray-400">kcal / min</p>
                <p className="font-display text-lg font-bold">{selected.caloriesPerMinute}</p>
              </div>
            </div>

            <section className="mt-6">
              <h4 className="flex items-center gap-2 font-display text-base font-bold"><ListChecks className="h-4 w-4 text-lime-400" /> How to perform</h4>
              <ol className="mt-2 ml-5 list-decimal space-y-1.5 text-sm leading-relaxed text-gray-300">
                {selected.instructions.map((step, index) => <li key={index}>{step}</li>)}
              </ol>
            </section>

            <section className="mt-5">
              <h4 className="flex items-center gap-2 font-display text-base font-bold"><Lightbulb className="h-4 w-4 text-lime-400" /> Pro tips</h4>
              <ul className="mt-2 ml-5 list-disc space-y-1.5 text-sm leading-relaxed text-gray-300">
                {selected.tips.map((tip, index) => <li key={index}>{tip}</li>)}
              </ul>
            </section>

            <section className="mt-5">
              <h4 className="flex items-center gap-2 font-display text-base font-bold"><AlertTriangle className="h-4 w-4 text-orange-400" /> Common mistakes</h4>
              <ul className="mt-2 ml-5 list-disc space-y-1.5 text-sm leading-relaxed text-gray-300">
                {selected.commonMistakes.map((mistake, index) => <li key={index}>{mistake}</li>)}
              </ul>
            </section>

            <section className="mt-5">
              <h4 className="flex items-center gap-2 font-display text-base font-bold"><Repeat2 className="h-4 w-4 text-lime-400" /> Alternative exercises</h4>
              <p className="muted mt-1">Tap an alternative to search for it in the library.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.alternatives.map((name) => (
                  <button key={name} onClick={() => searchFor(name)} className="chip transition hover:border-lime-400/40 hover:text-lime-300">
                    <Search className="h-3 w-3" /> {name}
                  </button>
                ))}
              </div>
            </section>

            <button onClick={() => addToWorkout(selected)} className="btn-lime mt-6 w-full">
              <Plus className="h-4 w-4" /> Add to today's workout
            </button>
            <p className="muted mt-2 text-center">Adds this exercise to the first workout day in your plan.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
