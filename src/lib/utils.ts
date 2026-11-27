import { clsx, type ClassValue } from 'clsx';
import type { ActivityLevel, FitnessLevel, Gender, PrimaryGoal } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function todayKey(date: Date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function prettyDate(dateKey: string, options?: Intl.DateTimeFormatOptions) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m ?? 1) - 1, d ?? 1);
  return date.toLocaleDateString('en-US', options ?? { month: 'short', day: 'numeric', year: 'numeric' });
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function percent(value: number, target: number) {
  if (!target || target <= 0) return 0;
  return clamp(Math.round((value / target) * 100), 0, 100);
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

const MOTIVATIONS = [
  'Small steps every day add up to big results. Let’s go! 💪',
  'The only bad workout is the one you didn’t do. Make it count.',
  'Your future self is counting on you today. Show up! 🔥',
  'Stronger than yesterday. That’s the whole goal.',
  'Progress over perfection. Every rep matters.',
  'You don’t have to be extreme, just consistent. ✨',
  'Champions are made in the moments nobody is watching.',
  'Fuel your body, challenge your mind, trust the process.',
];

export function dailyMotivation() {
  const day = Math.floor(Date.now() / 86400000);
  return MOTIVATIONS[day % MOTIVATIONS.length];
}

export const goalLabels: Record<PrimaryGoal, string> = {
  'lose-weight': 'Lose Weight',
  'build-muscle': 'Build Muscle',
  'improve-endurance': 'Improve Endurance',
  'maintain-fitness': 'Maintain Fitness',
  'improve-health': 'Improve Overall Health',
};

export const levelLabels: Record<FitnessLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const activityLabels: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary — little to no exercise',
  light: 'Lightly active — 1–3 days/week',
  moderate: 'Moderately active — 3–5 days/week',
  active: 'Very active — 6–7 days/week',
  'very-active': 'Athlete — twice daily training',
};

export const genderLabels: Record<Gender, string> = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
  'prefer-not': 'Prefer not to say',
};

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function calculateTargets(profile: {
  age?: number;
  currentWeight?: number;
  height?: number;
  gender?: Gender;
  activityLevel?: ActivityLevel;
  primaryGoal?: PrimaryGoal;
  fitnessLevel?: FitnessLevel;
}): { calories: number; protein: number; carbs: number; fat: number; fiber: number; water: number } {
  const weight = profile.currentWeight ?? 70;
  const height = profile.height ?? 175;
  const age = profile.age ?? 30;
  const bmr =
    profile.gender === 'female'
      ? 10 * weight + 6.25 * height - 5 * age - 161
      : 10 * weight + 6.25 * height - 5 * age + 5;
  const factors: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    'very-active': 1.9,
  };
  const maintenance = Math.round(bmr * (factors[profile.activityLevel ?? 'moderate'] ?? 1.55));
  let calories = maintenance;
  if (profile.primaryGoal === 'lose-weight') calories = Math.round(maintenance * 0.85);
  if (profile.primaryGoal === 'build-muscle') calories = Math.round(maintenance * 1.1);
  // Never prescribe dangerously low intake.
  calories = Math.max(calories, profile.gender === 'female' ? 1400 : 1600);

  const protein = Math.round(weight * (profile.primaryGoal === 'build-muscle' ? 2 : 1.6));
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(Math.round((calories - protein * 4 - fat * 9) / 4), 80);
  const fiber = 25 + (profile.fitnessLevel === 'advanced' ? 5 : 0);
  const water = Math.round(weight * 35);
  return { calories, protein, carbs, fat, fiber, water };
}

export function estimateCalories(duration: number, level: FitnessLevel) {
  const multiplier = level === 'advanced' ? 11 : level === 'intermediate' ? 9 : 7.5;
  return Math.round(duration * multiplier);
}
