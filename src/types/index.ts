export type Gender = 'male' | 'female' | 'other' | 'prefer-not';
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type PrimaryGoal =
  | 'lose-weight'
  | 'build-muscle'
  | 'improve-endurance'
  | 'maintain-fitness'
  | 'improve-health';
export type WorkoutLocation = 'home' | 'gym' | 'outdoors';
export type DietaryPreference = 'none' | 'vegetarian' | 'vegan' | 'high-protein';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Core'
  | 'Cardio'
  | 'Full Body';
export type Equipment =
  | 'Bodyweight'
  | 'Dumbbells'
  | 'Barbell'
  | 'Kettlebell'
  | 'Resistance Band'
  | 'Machine'
  | 'Pull-up Bar'
  | 'Yoga Mat'
  | 'Jump Rope';
export type ExerciseType = 'Strength' | 'Cardio' | 'Flexibility' | 'Core' | 'Mobility';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  age?: number;
  gender?: Gender;
  height?: number;
  currentWeight?: number;
  targetWeight?: number;
  fitnessLevel: FitnessLevel;
  primaryGoal: PrimaryGoal;
  workoutLocation: WorkoutLocation;
  equipment: Equipment[];
  workoutDays: number;
  sessionDuration: number;
  dietaryPreference: DietaryPreference;
  foodAllergies: string;
  sleepDuration: number;
  activityLevel: ActivityLevel;
  onboardingComplete: boolean;
  createdAt: string;
  avatar?: string;
  notifications: {
    workoutReminders: boolean;
    mealReminders: boolean;
    weeklyReport: boolean;
    achievements: boolean;
  };
}

export interface Exercise {
  id: string;
  name: string;
  image: string;
  muscleGroup: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment;
  type: ExerciseType;
  difficulty: Difficulty;
  sets: number;
  reps: string;
  restSeconds: number;
  durationSeconds?: number;
  instructions: string[];
  tips: string[];
  commonMistakes: string[];
  alternatives: string[];
  caloriesPerMinute: number;
  description: string;
}

export interface PlannedExercise extends Exercise {
  plannedSets: number;
  plannedReps: string;
  plannedRest: number;
  completed?: boolean;
  skipped?: boolean;
}

export interface WorkoutDay {
  id: string;
  day: string;
  dayIndex: number;
  title: string;
  focus: MuscleGroup | 'Rest' | 'Active Recovery';
  isRest: boolean;
  duration: number;
  difficulty: Difficulty;
  exercises: PlannedExercise[];
}

export interface WorkoutPlan {
  id: string;
  title: string;
  goal: PrimaryGoal;
  level: FitnessLevel;
  location: WorkoutLocation;
  daysPerWeek: number;
  sessionDuration: number;
  targetMuscles: MuscleGroup[];
  createdAt: string;
  days: WorkoutDay[];
  generatedFor: string;
}

export interface WorkoutLog {
  id: string;
  date: string;
  name: string;
  durationMinutes: number;
  exercisesCompleted: number;
  totalExercises: number;
  totalSets: number;
  calories: number;
  focus: string;
  exerciseNames: string[];
  status: 'completed' | 'skipped';
}

export interface WeightEntry {
  id: string;
  date: string;
  weight: number;
}

export interface FoodItem {
  id: string;
  name: string;
  image: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  tags: string[];
  prepMinutes: number;
  ingredients: string[];
}

export interface Meal extends FoodItem {
  completed?: boolean;
}

export interface MealPlan {
  id: string;
  createdAt: string;
  caloriesTarget: number;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal[];
  generatedFor: string;
}

export interface FoodDiaryEntry {
  id: string;
  foodId: string;
  name: string;
  date: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealType: string;
}

export interface WaterEntry {
  id: string;
  date: string;
  amount: number;
  time: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: number;
  category: 'workout' | 'streak' | 'nutrition' | 'weight';
}

export interface DailyActivity {
  date: string;
  label: string;
  workoutMinutes: number;
  calories: number;
  steps: number;
  water: number;
}

export interface ScheduledWorkout {
  id: string;
  date: string;
  workoutId?: string;
  title: string;
  type: 'workout' | 'rest' | 'missed';
  completed: boolean;
  focus?: string;
}

export interface NutritionTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  water: number;
}

export type PlanId = 'free' | 'pro' | 'elite';
export type BillingCycle = 'monthly' | 'yearly';

export interface Subscription {
  plan: PlanId;
  cycle: BillingCycle;
  status: 'active' | 'trialing' | 'canceled';
  startedAt: string;
  renewsAt: string;
  trialEndsAt?: string;
  amount: number;
  /** Email of the account that owns this subscription. */
  accountEmail?: string;
}

export interface NewsletterSubscription {
  email: string;
  subscribedAt: string;
}

export interface AppState {
  user: UserProfile | null;
  workoutPlan: WorkoutPlan | null;
  workoutHistory: WorkoutLog[];
  weightHistory: WeightEntry[];
  mealPlan: MealPlan | null;
  foodDiary: FoodDiaryEntry[];
  waterEntries: WaterEntry[];
  chatMessages: ChatMessage[];
  scheduledWorkouts: ScheduledWorkout[];
  achievements: string[];
  steps: Record<string, number>;
  theme: 'dark' | 'light';
  lastActiveDate: string;
  streak: number;
  subscription: Subscription | null;
  newsletter: NewsletterSubscription | null;
  regenerationCount: number;
  regenerationMonth: string;
  aiModel: string;
  voiceResponses: boolean;
}
