import type { Achievement } from '@/types';

export const achievements: Achievement[] = [
  { id: 'first-workout', name: 'First Workout', description: 'Complete your very first workout', icon: '🎉', requirement: 1, category: 'workout' },
  { id: 'streak-7', name: '7-Day Streak', description: 'Stay active for 7 days in a row', icon: '🔥', requirement: 7, category: 'streak' },
  { id: 'workouts-10', name: '10 Workouts Completed', description: 'Finish 10 workouts total', icon: '🏆', requirement: 10, category: 'workout' },
  { id: 'goal-milestone', name: 'Goal Milestone', description: 'Reach your target weight', icon: '🎯', requirement: 100, category: 'weight' },
  { id: 'hydration-hero', name: 'Hydration Hero', description: 'Hit your water goal for 5 days', icon: '💧', requirement: 5, category: 'nutrition' },
  { id: 'early-bird', name: 'Early Bird', description: 'Complete a morning workout', icon: '🌅', requirement: 1, category: 'workout' },
  { id: 'meal-prep', name: 'Meal Prep Pro', description: 'Log 20 meals in your food diary', icon: '🥗', requirement: 20, category: 'nutrition' },
  { id: 'workouts-25', name: 'Unstoppable', description: 'Finish 25 workouts total', icon: '⚡', requirement: 25, category: 'workout' },
];

export const weeklyActivity = [
  { label: 'Mon', workoutMinutes: 45, calories: 380, steps: 8200, water: 2100 },
  { label: 'Tue', workoutMinutes: 30, calories: 260, steps: 6400, water: 1800 },
  { label: 'Wed', workoutMinutes: 60, calories: 520, steps: 10400, water: 2500 },
  { label: 'Thu', workoutMinutes: 0, calories: 0, steps: 5100, water: 1600 },
  { label: 'Fri', workoutMinutes: 45, calories: 410, steps: 9100, water: 2300 },
  { label: 'Sat', workoutMinutes: 75, calories: 640, steps: 12200, water: 2800 },
  { label: 'Sun', workoutMinutes: 20, calories: 160, steps: 4800, water: 1700 },
];

export const monthlyActivity = [
  { label: 'Week 1', workouts: 4, minutes: 180, calories: 1520 },
  { label: 'Week 2', workouts: 5, minutes: 240, calories: 1980 },
  { label: 'Week 3', workouts: 3, minutes: 135, calories: 1120 },
  { label: 'Week 4', workouts: 6, minutes: 300, calories: 2450 },
];

export const testimonials = [
  {
    name: 'Sarah Mitchell',
    role: 'Lost 18 lbs in 4 months',
    avatar: 'https://i.pravatar.cc/150?img=47',
    quote: 'FitPilot AI gave me a plan that actually fit my life. The workouts change as I get stronger, and the nutrition guidance finally made the pieces click.',
  },
  {
    name: 'James Carter',
    role: 'Built 12 lbs of lean muscle',
    avatar: 'https://i.pravatar.cc/150?img=12',
    quote: 'I used to wander around the gym without a plan. Now every session has purpose. The progress charts keep me motivated to show up even on hard days.',
  },
  {
    name: 'Priya Sharma',
    role: 'Training from home',
    avatar: 'https://i.pravatar.cc/150?img=45',
    quote: 'The home workouts are brilliant — no fancy equipment needed. The AI coach answers all my little questions at 6am when nobody else is awake.',
  },
];
