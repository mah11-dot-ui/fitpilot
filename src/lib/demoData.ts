import { achievements } from '@/data/achievements';
import { createSubscription } from '@/data/plans';
import { generateWorkoutPlan } from './planGenerator';
import { generateMealPlan } from './nutrition';
import { todayKey, calculateTargets, uid } from './utils';
import type { AppState, FoodDiaryEntry, UserProfile, WaterEntry, WeightEntry, WorkoutLog } from '@/types';

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return todayKey(d);
}

export const demoProfile: UserProfile = {
  id: 'demo-user',
  fullName: 'Alex Morgan',
  email: 'demo@fitpilot.ai',
  age: 29,
  gender: 'male',
  height: 178,
  currentWeight: 78.4,
  targetWeight: 72,
  fitnessLevel: 'intermediate',
  primaryGoal: 'lose-weight',
  workoutLocation: 'gym',
  equipment: ['Bodyweight', 'Dumbbells', 'Barbell', 'Machine', 'Pull-up Bar', 'Kettlebell', 'Resistance Band'],
  workoutDays: 5,
  sessionDuration: 45,
  dietaryPreference: 'high-protein',
  foodAllergies: '',
  sleepDuration: 7.5,
  activityLevel: 'moderate',
  onboardingComplete: true,
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 62).toISOString(),
  notifications: { workoutReminders: true, mealReminders: true, weeklyReport: true, achievements: true },
};

export function createDemoState(): AppState {
  const profile = { ...demoProfile };
  const plan = generateWorkoutPlan(profile);
  const targets = calculateTargets(profile);
  const mealPlan = generateMealPlan(profile, targets);

  const trainingDays = plan.days.filter((d) => !d.isRest && d.exercises.length > 0);
  const workoutHistory: WorkoutLog[] = Array.from({ length: 14 }, (_, i) => {
    const offset = i * 3 + (i % 2);
    const day = trainingDays[i % trainingDays.length];
    const duration = [45, 30, 60, 45, 50, 35, 45][i % 7];
    return {
      id: uid('log'),
      date: daysAgo(offset + 1),
      name: day?.title ?? 'Full Body Strength',
      durationMinutes: duration,
      exercisesCompleted: day?.exercises.length ?? 5,
      totalExercises: day?.exercises.length ?? 5,
      totalSets: (day?.exercises.length ?? 5) * 3,
      calories: Math.round(duration * 8.5),
      focus: day?.focus ?? 'Full Body',
      exerciseNames: (day?.exercises ?? []).slice(0, 4).map((e) => e.name),
      status: 'completed' as const,
    };
  }).sort((a, b) => b.date.localeCompare(a.date));

  const weightHistory: WeightEntry[] = Array.from({ length: 12 }, (_, i) => ({
    id: uid('weight'),
    date: daysAgo((11 - i) * 6),
    weight: Number((82.5 - i * 0.34 + (i % 3 === 0 ? 0.2 : 0)).toFixed(1)),
  }));

  const foodDiary: FoodDiaryEntry[] = [
    { id: uid('food'), foodId: mealPlan.breakfast.id, name: mealPlan.breakfast.name, date: todayKey(), servings: 1, calories: mealPlan.breakfast.calories, protein: mealPlan.breakfast.protein, carbs: mealPlan.breakfast.carbs, fat: mealPlan.breakfast.fat, mealType: 'Breakfast' },
    { id: uid('food'), foodId: mealPlan.lunch.id, name: mealPlan.lunch.name, date: todayKey(), servings: 1, calories: mealPlan.lunch.calories, protein: mealPlan.lunch.protein, carbs: mealPlan.lunch.carbs, fat: mealPlan.lunch.fat, mealType: 'Lunch' },
  ];

  const waterEntries: WaterEntry[] = [
    { id: uid('water'), date: todayKey(), amount: 500, time: '08:15' },
    { id: uid('water'), date: todayKey(), amount: 250, time: '10:40' },
    { id: uid('water'), date: todayKey(), amount: 500, time: '13:20' },
  ];

  const steps: Record<string, number> = {};
  for (let i = 0; i < 14; i++) steps[daysAgo(i)] = 5000 + Math.round(Math.abs(Math.sin(i * 1.7)) * 7000);

  return {
    user: profile,
    workoutPlan: plan,
    workoutHistory,
    weightHistory,
    mealPlan,
    foodDiary,
    waterEntries,
    chatMessages: [
      {
        id: uid('msg'),
        role: 'assistant',
        content: `Welcome to your AI coach, Alex! 👋 I've reviewed your plan and targets. Ask me anything about training, nutrition or recovery — I'm here around the clock.`,
        timestamp: new Date(Date.now() - 60000).toISOString(),
      },
    ],
    scheduledWorkouts: plan.days.slice(0, 5).map((day, i) => ({
      id: uid('sched'),
      date: daysAgo((i % 2 === 0 ? -i - 1 : i - 3)),
      workoutId: day.id,
      title: day.title,
      type: 'workout' as const,
      completed: i < 2,
      focus: day.focus,
    })),
    achievements: achievements.slice(0, 4).map((a) => a.id),
    steps,
    theme: 'dark',
    lastActiveDate: todayKey(),
    streak: 6,
    subscription: createSubscription('pro', 'monthly'),
    newsletter: { email: demoProfile.email, subscribedAt: new Date(Date.now() - 86400000 * 30).toISOString() },
    regenerationCount: 0,
    regenerationMonth: new Date().toISOString().slice(0, 7),
    aiModel: 'gemini-2.5-flash',
    voiceResponses: false,
  };
}
