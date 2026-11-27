import { exercises } from '@/data/exercises';
import type {
  Difficulty, Equipment, Exercise, FitnessLevel, MuscleGroup, PlannedExercise,
  PrimaryGoal, UserProfile, WorkoutDay, WorkoutLocation, WorkoutPlan,
} from '@/types';
import { uid } from './utils';

const HOME_EQUIPMENT: Equipment[] = ['Bodyweight', 'Dumbbells', 'Kettlebell', 'Resistance Band', 'Yoga Mat', 'Jump Rope'];
const OUTDOOR_EQUIPMENT: Equipment[] = ['Bodyweight', 'Jump Rope', 'Resistance Band', 'Yoga Mat'];
const GYM_EQUIPMENT: Equipment[] = ['Bodyweight', 'Dumbbells', 'Barbell', 'Kettlebell', 'Resistance Band', 'Machine', 'Pull-up Bar', 'Yoga Mat', 'Jump Rope'];

const ALLOWED_BY_LEVEL: Record<FitnessLevel, Exercise['difficulty'][]> = {
  beginner: ['Beginner'],
  intermediate: ['Beginner', 'Intermediate'],
  advanced: ['Beginner', 'Intermediate', 'Advanced'],
};

interface DayBlueprint { title: string; focus: WorkoutDay['focus']; }

const SPLITS: Record<number, DayBlueprint[]> = {
  2: [
    { title: 'Full Body Strength', focus: 'Full Body' },
    { title: 'Cardio & Core Conditioning', focus: 'Cardio' },
  ],
  3: [
    { title: 'Full Body Strength', focus: 'Full Body' },
    { title: 'Cardio & Core', focus: 'Cardio' },
    { title: 'Upper Body & Legs', focus: 'Full Body' },
  ],
  4: [
    { title: 'Chest, Shoulders & Triceps', focus: 'Chest' },
    { title: 'Back, Biceps & Core', focus: 'Back' },
    { title: 'Legs & Glutes', focus: 'Legs' },
    { title: 'Full Body Conditioning', focus: 'Full Body' },
  ],
  5: [
    { title: 'Chest & Triceps', focus: 'Chest' },
    { title: 'Back & Biceps', focus: 'Back' },
    { title: 'Cardio & Core', focus: 'Cardio' },
    { title: 'Legs & Shoulders', focus: 'Legs' },
    { title: 'Full Body Power', focus: 'Full Body' },
  ],
  6: [
    { title: 'Chest & Triceps', focus: 'Chest' },
    { title: 'Back & Biceps', focus: 'Back' },
    { title: 'Legs & Glutes', focus: 'Legs' },
    { title: 'Shoulders & Core', focus: 'Shoulders' },
    { title: 'Cardio & Core', focus: 'Cardio' },
    { title: 'Full Body Conditioning', focus: 'Full Body' },
  ],
  7: [
    { title: 'Chest & Triceps', focus: 'Chest' },
    { title: 'Back & Biceps', focus: 'Back' },
    { title: 'Legs & Glutes', focus: 'Legs' },
    { title: 'Shoulders & Core', focus: 'Shoulders' },
    { title: 'Cardio & Core', focus: 'Cardio' },
    { title: 'Arms & Abs', focus: 'Arms' },
    { title: 'Full Body Power', focus: 'Full Body' },
  ],
};

const GOAL_TITLES: Record<PrimaryGoal, string> = {
  'lose-weight': 'Fat Loss Accelerator',
  'build-muscle': 'Muscle Builder',
  'improve-endurance': 'Endurance Engine',
  'maintain-fitness': 'Balanced Fitness',
  'improve-health': 'Healthy Lifestyle',
};

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function allowedEquipment(location: WorkoutLocation, userEquipment: Equipment[]) {
  const locationSet = location === 'gym' ? GYM_EQUIPMENT : location === 'outdoors' ? OUTDOOR_EQUIPMENT : HOME_EQUIPMENT;
  const set = new Set<Equipment>(locationSet.filter((e) => userEquipment.includes(e)));
  // Bodyweight is always available.
  set.add('Bodyweight');
  return set;
}

function scoreExercise(ex: Exercise, focus: WorkoutDay['focus'], goal: PrimaryGoal, equipment: Set<Equipment>, level: FitnessLevel) {
  let score = 0;
  if (focus !== 'Rest' && focus !== 'Active Recovery') {
    if (ex.muscleGroup === focus) score += 10;
    if (ex.secondaryMuscles.includes(focus as MuscleGroup)) score += 4;
  }
  if (ex.equipment === 'Bodyweight') score += 2;
  if (equipment.has(ex.equipment)) score += 5;
  if (ALLOWED_BY_LEVEL[level].includes(ex.difficulty)) score += 3;
  if (goal === 'lose-weight' || goal === 'improve-endurance') {
    if (ex.type === 'Cardio') score += 8;
    if (ex.type === 'Strength') score += 2;
  }
  if (goal === 'build-muscle') {
    if (ex.type === 'Strength') score += 8;
    if (ex.muscleGroup === 'Chest' || ex.muscleGroup === 'Back' || ex.muscleGroup === 'Legs') score += 3;
  }
  if (goal === 'improve-health' && ex.type === 'Flexibility') score += 5;
  if (focus === 'Cardio' && ex.type === 'Cardio') score += 6;
  return score;
}

function tailor(ex: Exercise, goal: PrimaryGoal, level: FitnessLevel, duration: number): PlannedExercise {
  let sets = ex.sets;
  let reps = ex.reps;
  let rest = ex.restSeconds;
  if (level === 'beginner') sets = Math.max(2, Math.min(sets, 3));
  if (level === 'advanced') sets = Math.min(sets + 1, 6);
  if (goal === 'build-muscle') { reps = level === 'advanced' ? '5–8' : '8–10'; rest = Math.max(rest, 90); }
  if (goal === 'lose-weight' || goal === 'improve-endurance') { reps = '12–15'; rest = Math.max(30, Math.min(rest, 60)); }
  if (duration <= 20) sets = Math.max(2, sets - 1);
  return { ...ex, plannedSets: sets, plannedReps: reps, plannedRest: rest };
}

function exerciseCount(duration: number) {
  if (duration <= 20) return 3;
  if (duration <= 35) return 4;
  if (duration <= 50) return 5;
  if (duration <= 70) return 6;
  return 8;
}

function pickExercises(
  focus: WorkoutDay['focus'],
  goal: PrimaryGoal,
  level: FitnessLevel,
  location: WorkoutLocation,
  equipment: Equipment[],
  count: number,
  used: Set<string>,
): PlannedExercise[] {
  const equipSet = allowedEquipment(location, equipment);
  const pool = exercises
    .filter((ex) => equipSet.has(ex.equipment))
    .filter((ex) => ALLOWED_BY_LEVEL[level].includes(ex.difficulty))
    .filter((ex) => !used.has(ex.id))
    .map((ex) => ({ ex, score: scoreExercise(ex, focus, goal, equipSet, level) }))
    .sort((a, b) => b.score - a.score || a.ex.name.localeCompare(b.ex.name));

  const chosen: PlannedExercise[] = [];
  for (const { ex } of pool) {
    if (chosen.length >= count) break;
    chosen.push(tailor(ex, goal, level, 60));
    used.add(ex.id);
  }
  // Fallback if the filtered pool was smaller than requested.
  if (chosen.length < count) {
    for (const ex of exercises) {
      if (chosen.length >= count) break;
      if (used.has(ex.id)) continue;
      chosen.push(tailor(ex, goal, level, 60));
      used.add(ex.id);
    }
  }
  return chosen;
}

export function generateWorkoutPlan(profile: UserProfile, maxDays = 7): WorkoutPlan {
  const daysCount = Math.max(2, Math.min(profile.workoutDays || 4, 7, maxDays));
  const blueprint = [...SPLITS[daysCount]];
  const used = new Set<string>();
  const goal = profile.primaryGoal;
  const level = profile.fitnessLevel;
  const location = profile.workoutLocation;
  const equipment: Equipment[] = profile.equipment?.length ? profile.equipment : ['Bodyweight'];
  const count = exerciseCount(profile.sessionDuration || 45);

  // Sprint-style programs simply shuffle the same blueprint; all other goals use it as-is.
  if (goal === 'improve-endurance' && daysCount >= 4) {
    blueprint.sort((a, b) => (a.focus === 'Cardio' ? -1 : b.focus === 'Cardio' ? 1 : 0));
  }

  const days: WorkoutDay[] = DAY_NAMES.map((day, index) => {
    const isWorkoutDay = index < daysCount;
    if (!isWorkoutDay) {
      return {
        id: uid('day'), day, dayIndex: index, title: 'Rest & Recover',
        focus: 'Rest', isRest: true, duration: 0, difficulty: level[0].toUpperCase() + level.slice(1) as Exercise['difficulty'], exercises: [],
      };
    }
    const plan = blueprint[index];
    const exs = pickExercises(plan.focus, goal, level, location, equipment, count, used);
    return {
      id: uid('day'), day, dayIndex: index,
      title: plan.title,
      focus: plan.focus,
      isRest: false,
      duration: profile.sessionDuration || 45,
      difficulty: (level[0].toUpperCase() + level.slice(1)) as Difficulty,
      exercises: exs,
    };
  });

  const targetMuscles = Array.from(new Set(days.filter((d) => !d.isRest).map((d) => d.focus).filter((f): f is MuscleGroup => f !== 'Rest' && f !== 'Active Recovery')));

  return {
    id: uid('plan'),
    title: `${GOAL_TITLES[goal]} — ${level[0].toUpperCase()}${level.slice(1)}`,
    goal,
    level,
    location,
    daysPerWeek: daysCount,
    sessionDuration: profile.sessionDuration || 45,
    targetMuscles,
    createdAt: new Date().toISOString(),
    days,
    generatedFor: profile.id,
  };
}

export function getTodayWorkout(plan: WorkoutPlan | null): WorkoutDay | null {
  if (!plan) return null;
  const jsDay = new Date().getDay();
  const index = jsDay === 0 ? 6 : jsDay - 1;
  return plan.days[index] ?? null;
}
