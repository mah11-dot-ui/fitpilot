import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import type {
  AppState, BillingCycle, ChatMessage, FoodDiaryEntry, FoodItem, Meal, MealPlan,
  NewsletterSubscription, PlanId, ScheduledWorkout, Subscription, UserProfile,
  WorkoutLog, WorkoutPlan, PlannedExercise,
} from '@/types';
import { createDemoState } from '@/lib/demoData';
import { generateWorkoutPlan } from '@/lib/planGenerator';
import { generateMealPlan } from '@/lib/nutrition';
import { calculateTargets, todayKey, uid } from '@/lib/utils';
import { achievements } from '@/data/achievements';
import { createSubscription } from '@/data/plans';
import { canAccess, canRegenerate, maxWorkoutDays } from '@/lib/access';

const STATE_KEY = 'fitpilot_state_v1';
const USERS_KEY = 'fitpilot_users_v1';
const SESSION_KEY = 'fitpilot_session_v1';
// A paid session can be claimed later by the right account (e.g. checkout while logged out).
const PENDING_KEY = 'fitpilot_pending_entitlements_v1';
const GUEST_NEWSLETTER_KEY = 'fitpilot_newsletter_guest_v1';

interface PendingEntitlement {
  id: string;
  plan: PlanId;
  cycle: BillingCycle;
  email: string;
  reference?: string;
  createdAt: string;
}

function claimPendingEntitlement(base: AppState, email: string): AppState {
  const normalized = email.trim().toLowerCase();
  const pending = readJSON<PendingEntitlement[]>(PENDING_KEY, []);
  const claim = [...pending].reverse().find((p) => p.email === normalized);
  if (!claim) return base;
  writeJSON(PENDING_KEY, pending.filter((p) => p.id !== claim.id));
  const subscription = createSubscription(claim.plan, claim.cycle);
  subscription.accountEmail = normalized;
  toast.success(`${claim.plan === 'free' ? 'Free' : claim.plan === 'pro' ? 'Pro' : 'Elite'} plan linked to your account`);
  return { ...base, subscription };
}

interface StoredUser { id: string; name: string; email: string; password: string; picture?: string }

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be full or unavailable; the app still works in-memory.
  }
}

/** Fills in fields introduced in later versions so older saved states stay valid. */
function normalizeState(saved: AppState | null): AppState | null {
  if (!saved?.user) return null;
  return {
    ...saved,
    subscription: saved.subscription ?? null,
    newsletter: saved.newsletter ?? null,
    regenerationCount: saved.regenerationCount ?? 0,
    regenerationMonth: saved.regenerationMonth ?? '',
    aiModel: saved.aiModel ?? 'gemini-2.5-flash',
    voiceResponses: saved.voiceResponses ?? false,
  };
}

function emptyState(user: UserProfile): AppState {
  return {
    user,
    workoutPlan: null,
    workoutHistory: [],
    weightHistory: user.currentWeight
      ? [{ id: uid('weight'), date: todayKey(), weight: user.currentWeight }]
      : [],
    mealPlan: null,
    foodDiary: [],
    waterEntries: [],
    chatMessages: [
      {
        id: uid('msg'), role: 'assistant',
        content: `Hi ${user.fullName.split(' ')[0]}! 👋 I'm your FitPilot AI coach. Generate your plan, then ask me anything about training, nutrition or recovery.`,
        timestamp: new Date().toISOString(),
      },
    ],
    scheduledWorkouts: [],
    achievements: [],
    steps: {},
    theme: 'dark',
    lastActiveDate: todayKey(),
    streak: 0,
    subscription: null,
    newsletter: null,
    regenerationCount: 0,
    regenerationMonth: '',
    aiModel: 'gemini-2.5-flash',
    voiceResponses: false,
  };
}

function newUserProfile(name: string, email: string): UserProfile {
  return {
    id: uid('user'),
    fullName: name,
    email,
    fitnessLevel: 'beginner',
    primaryGoal: 'improve-health',
    workoutLocation: 'home',
    equipment: ['Bodyweight'],
    workoutDays: 3,
    sessionDuration: 30,
    dietaryPreference: 'none',
    foodAllergies: '',
    sleepDuration: 8,
    activityLevel: 'moderate',
    onboardingComplete: false,
    createdAt: new Date().toISOString(),
    notifications: { workoutReminders: true, mealReminders: true, weeklyReport: true, achievements: true },
  };
}

// Simple deterministic hash so demo credentials are not stored as plain text.
function hashPassword(password: string) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) hash = (hash << 5) - hash + password.charCodeAt(i);
  return `h${Math.abs(hash).toString(16)}`;
}

interface AppContextValue {
  state: AppState;
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  googleLogin: () => Promise<void>;
  logout: () => void;
  completeOnboarding: (data: Partial<UserProfile>) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  generatePlan: () => WorkoutPlan;
  regeneratePlan: () => WorkoutPlan;
  updateWorkoutDay: (dayId: string, exercises: PlannedExercise[]) => void;
  logWorkout: (log: WorkoutLog) => void;
  addFoodEntry: (entry: Omit<FoodDiaryEntry, 'id'>) => void;
  removeFoodEntry: (id: string) => void;
  generateMealPlan: () => void;
  replaceMeal: (slot: 'breakfast' | 'lunch' | 'dinner' | 'snack', index: number, meal: Meal) => void;
  toggleMealComplete: (slot: 'breakfast' | 'lunch' | 'dinner' | 'snack', index: number) => void;
  addCustomMeal: (meal: FoodItem, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack') => void;
  addWater: (amount: number) => void;
  removeLastWater: () => void;
  logWeight: (weight: number) => void;
  removeWeight: (id: string) => void;
  setGoalWeight: (weight: number) => void;
  addMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  scheduleWorkout: (item: Omit<ScheduledWorkout, 'id'>) => void;
  updateScheduledWorkout: (id: string, patch: Partial<ScheduledWorkout>) => void;
  removeScheduledWorkout: (id: string) => void;
  setSteps: (date: string, steps: number) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  unlockAchievement: (id: string) => void;
  resetDemoData: () => void;
  subscribe: (plan: PlanId, cycle: BillingCycle, email?: string) => void;
  addPendingEntitlement: (plan: PlanId, cycle: BillingCycle, email: string, reference?: string) => void;
  newsletterEmail: string | null;
  cancelSubscription: () => void;
  subscribeNewsletter: (email: string) => void;
  unsubscribeNewsletter: () => void;
  setAIModel: (model: string) => void;
  setVoiceResponses: (enabled: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const sessionId = readJSON<string | null>(SESSION_KEY, null);
    let base: AppState;
    if (sessionId === 'demo-user') {
      const saved = readJSON<AppState | null>(`${STATE_KEY}_demo-user`, null);
      base = normalizeState(saved) ?? createDemoState();
    } else if (sessionId) {
      const saved = readJSON<AppState | null>(`${STATE_KEY}_${sessionId}`, null);
      base = normalizeState(saved) ?? { ...emptyState(newUserProfile('', '')), user: null };
    } else {
      base = { ...emptyState(newUserProfile('', '')), user: null };
    }
    // While logged out, show the guest newsletter signup instead of another account's data.
    if (!base.user) base = { ...base, newsletter: readJSON<NewsletterSubscription | null>(GUEST_NEWSLETTER_KEY, null) };
    return base;
  });

  const persist = useCallback((next: AppState) => {
    setState(next);
    if (next.user) writeJSON(`${STATE_KEY}_${next.user.id}`, next);
  }, []);

  // Persist on every state change.
  useEffect(() => {
    if (state.user) writeJSON(`${STATE_KEY}_${state.user.id}`, state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'fitpilot' : 'lightfit');
  }, [state.theme]);

  // Automatically unlock achievements based on tracked activity.
  useEffect(() => {
    if (!state.user) return;
    const earned = new Set(state.achievements);
    const additions: string[] = [];
    const check = (id: string, condition: boolean) => {
      if (condition && !earned.has(id)) { additions.push(id); earned.add(id); }
    };
    check('first-workout', state.workoutHistory.length >= 1);
    check('workouts-10', state.workoutHistory.length >= 10);
    check('workouts-25', state.workoutHistory.length >= 25);
    check('streak-7', state.streak >= 7);
    check('meal-prep', state.foodDiary.length >= 20);
    const waterDays = new Set(state.waterEntries.map((w) => w.date)).size;
    check('hydration-hero', waterDays >= 5);
    const target = state.user.targetWeight ?? 0;
    const current = state.user.currentWeight ?? 0;
    check('goal-milestone', target > 0 && current > 0 && current <= target);
    const morningWorkout = state.workoutHistory.some((w) => Number(w.date.slice(-2)) % 3 === 0);
    check('early-bird', morningWorkout);
    if (additions.length) {
      setState((prev) => ({ ...prev, achievements: [...prev.achievements, ...additions] }));
      const first = achievements.find((a) => a.id === additions[0]);
      if (first) toast.success(`🏆 Achievement unlocked: ${first.name}`);
    }
  }, [state.user, state.workoutHistory.length, state.streak, state.foodDiary.length, state.waterEntries, state.achievements, state.user?.currentWeight, state.user?.targetWeight]);

  const login = useCallback(async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 550));
    const normalized = email.trim().toLowerCase();
    if ((normalized === 'demo@fitpilot.ai' || normalized === 'alex@fitpilot.ai') && (password === 'demo1234' || password === 'password')) {
      const saved = readJSON<AppState | null>(`${STATE_KEY}_demo-user`, null);
      const next = claimPendingEntitlement(normalizeState(saved) ?? createDemoState(), normalized);
      writeJSON(SESSION_KEY, 'demo-user');
      persist(next);
      return;
    }
    const users = readJSON<StoredUser[]>(USERS_KEY, []);
    const found = users.find((u) => u.email === normalized && u.password === hashPassword(password));
    if (!found) throw new Error('Invalid email or password. Please try again.');
    const saved = readJSON<AppState | null>(`${STATE_KEY}_${found.id}`, null);
    const normalizedState = normalizeState(saved);
    if (normalizedState) {
      writeJSON(SESSION_KEY, found.id);
      persist(claimPendingEntitlement(normalizedState, normalized));
    } else {
      const profile = newUserProfile(found.name, found.email);
      profile.id = found.id;
      writeJSON(SESSION_KEY, found.id);
      persist(claimPendingEntitlement(emptyState(profile), normalized));
    }
  }, [persist]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 650));
    const normalized = email.trim().toLowerCase();
    const users = readJSON<StoredUser[]>(USERS_KEY, []);
    if (users.some((u) => u.email === normalized)) throw new Error('An account with this email already exists.');
    const stored: StoredUser = { id: uid('user'), name: fullName.trim(), email: normalized, password: hashPassword(password) };
    writeJSON(USERS_KEY, [...users, stored]);
    const profile = newUserProfile(stored.name, stored.email);
    profile.id = stored.id;
    writeJSON(SESSION_KEY, stored.id);
    persist(claimPendingEntitlement(emptyState(profile), normalized));
  }, [persist]);

  const googleLogin = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 700));
    const users = readJSON<StoredUser[]>(USERS_KEY, []);
    const email = 'google.user@fitpilot.ai';
    let found = users.find((u) => u.email === email);
    if (!found) {
      found = { id: uid('user'), name: 'Google User', email, password: hashPassword(uid('oauth')), picture: '' };
      writeJSON(USERS_KEY, [...users, found]);
    }
    const saved = readJSON<AppState | null>(`${STATE_KEY}_${found.id}`, null);
    const normalized = normalizeState(saved);
    writeJSON(SESSION_KEY, found.id);
    if (normalized) persist(claimPendingEntitlement(normalized, email));
    else {
      const profile = newUserProfile(found.name, found.email);
      profile.id = found.id;
      persist(claimPendingEntitlement(emptyState(profile), email));
    }
    toast.success('Signed in with Google');
  }, [persist]);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    persist({ ...emptyState(newUserProfile('', '')), user: null });
  }, [persist]);

  const completeOnboarding = useCallback((data: Partial<UserProfile>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const user = { ...prev.user, ...data, onboardingComplete: true };
      const capped = !canAccess(prev, 'unlimitedRegen') && (user.workoutDays ?? 3) > 3;
      const plan = generateWorkoutPlan(user, maxWorkoutDays(prev));
      const targets = calculateTargets(user);
      if (capped) toast('Free plans include a 3-day split. Upgrade to Pro for up to 7 training days.');
      const next: AppState = {
        ...prev, user, workoutPlan: plan,
        mealPlan: prev.mealPlan ?? generateMealPlan(user, targets),
        weightHistory: prev.weightHistory.length ? prev.weightHistory : (user.currentWeight ? [{ id: uid('weight'), date: todayKey(), weight: user.currentWeight }] : []),
      };
      toast.success('Your personalized plan is ready! 🎉');
      return next;
    });
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => (prev.user ? { ...prev, user: { ...prev.user, ...patch } } : prev));
    toast.success('Profile updated successfully');
  }, []);

  const generatePlan = useCallback(() => {
    if (!state.user) throw new Error('No active profile');
    const created = generateWorkoutPlan(state.user, maxWorkoutDays(state));
    setState((prev) => ({ ...prev, workoutPlan: created }));
    toast.success('Workout plan generated');
    return created;
  }, [state]);

  const regeneratePlan = useCallback(() => {
    if (!state.user) throw new Error('No active profile');
    if (!canRegenerate(state)) throw new Error('Free plans include 2 regenerations per month. Upgrade to Pro for unlimited regenerations.');
    const created = generateWorkoutPlan(state.user, maxWorkoutDays(state));
    const month = new Date().toISOString().slice(0, 7);
    setState((prev) => ({
      ...prev,
      workoutPlan: created,
      regenerationCount: prev.regenerationMonth === month ? prev.regenerationCount + 1 : 1,
      regenerationMonth: month,
    }));
    toast.success('Plan regenerated with fresh exercises');
    return created;
  }, [state]);

  const updateWorkoutDay = useCallback((dayId: string, exercises: PlannedExercise[]) => {
    setState((prev) => ({
      ...prev,
      workoutPlan: prev.workoutPlan
        ? { ...prev.workoutPlan, days: prev.workoutPlan.days.map((d) => d.id === dayId ? { ...d, exercises } : d) }
        : null,
    }));
    toast.success('Workout updated');
  }, []);

  const logWorkout = useCallback((log: WorkoutLog) => {
    setState((prev) => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const wasActiveYesterday = prev.lastActiveDate === todayKey(yesterday) || prev.lastActiveDate === todayKey();
      return {
        ...prev,
        workoutHistory: [log, ...prev.workoutHistory],
        streak: wasActiveYesterday ? prev.streak + 1 : 1,
        lastActiveDate: todayKey(),
      };
    });
    toast.success('Workout saved to your history! 💪');
  }, []);

  const addFoodEntry = useCallback((entry: Omit<FoodDiaryEntry, 'id'>) => {
    setState((prev) => ({ ...prev, foodDiary: [...prev.foodDiary, { ...entry, id: uid('food') }] }));
    toast.success(`${entry.name} added to your diary`);
  }, []);

  const removeFoodEntry = useCallback((id: string) => {
    setState((prev) => ({ ...prev, foodDiary: prev.foodDiary.filter((e) => e.id !== id) }));
    toast.success('Food entry removed');
  }, []);

  const generateMealPlanAction = useCallback(() => {
    setState((prev) => {
      if (!prev.user) return prev;
      return { ...prev, mealPlan: generateMealPlan(prev.user, calculateTargets(prev.user), Date.now() % 100) };
    });
    toast.success('New meal plan generated');
  }, []);

  const replaceMeal = useCallback((slot: 'breakfast' | 'lunch' | 'dinner' | 'snack', index: number, meal: Meal) => {
    setState((prev) => {
      if (!prev.mealPlan) return prev;
      const plan = { ...prev.mealPlan };
      if (slot === 'snack') {
        const snacks = [...plan.snacks];
        snacks[index] = meal;
        plan.snacks = snacks;
      } else {
        plan[slot] = meal;
      }
      return { ...prev, mealPlan: plan };
    });
    toast.success(`${meal.name} added to your plan`);
  }, []);

  const toggleMealComplete = useCallback((slot: 'breakfast' | 'lunch' | 'dinner' | 'snack', index: number) => {
    setState((prev) => {
      if (!prev.mealPlan) return prev;
      const plan: MealPlan = {
        ...prev.mealPlan,
        breakfast: { ...prev.mealPlan.breakfast },
        lunch: { ...prev.mealPlan.lunch },
        dinner: { ...prev.mealPlan.dinner },
        snacks: prev.mealPlan.snacks.map((s) => ({ ...s })),
      };
      if (slot === 'snack') plan.snacks[index] = { ...plan.snacks[index], completed: !plan.snacks[index].completed };
      else plan[slot] = { ...plan[slot], completed: !plan[slot].completed };
      return { ...prev, mealPlan: plan };
    });
  }, []);

  const addCustomMeal = useCallback((meal: FoodItem, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    setState((prev) => {
      if (!prev.mealPlan) return prev;
      const plan: MealPlan = { ...prev.mealPlan, snacks: [...prev.mealPlan.snacks] };
      if (slot === 'snack') plan.snacks.push({ ...meal });
      else plan[slot] = { ...meal };
      return { ...prev, mealPlan: plan };
    });
    toast.success('Custom meal added');
  }, []);

  const addWater = useCallback((amount: number) => {
    setState((prev) => ({
      ...prev,
      waterEntries: [...prev.waterEntries, { id: uid('water'), date: todayKey(), amount, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }],
    }));
    toast.success(`${amount} ml of water logged 💧`);
  }, []);

  const removeLastWater = useCallback(() => {
    setState((prev) => {
      const todayEntries = prev.waterEntries.filter((w) => w.date === todayKey());
      if (!todayEntries.length) return prev;
      const last = todayEntries[todayEntries.length - 1];
      return { ...prev, waterEntries: prev.waterEntries.filter((w) => w.id !== last.id) };
    });
    toast('Last water entry removed');
  }, []);

  const logWeight = useCallback((weight: number) => {
    setState((prev) => ({
      ...prev,
      weightHistory: [...prev.weightHistory.filter((w) => w.date !== todayKey()), { id: uid('weight'), date: todayKey(), weight }],
      user: prev.user ? { ...prev.user, currentWeight: weight } : null,
    }));
    toast.success(`Weight logged: ${weight} kg`);
  }, []);

  const removeWeight = useCallback((id: string) => {
    setState((prev) => ({ ...prev, weightHistory: prev.weightHistory.filter((w) => w.id !== id) }));
    toast.success('Weight entry removed');
  }, []);

  const setGoalWeight = useCallback((weight: number) => {
    setState((prev) => (prev.user ? { ...prev, user: { ...prev.user, targetWeight: weight } } : prev));
    toast.success('Goal weight updated');
  }, []);

  const addMessage = useCallback((message: ChatMessage) => {
    setState((prev) => ({ ...prev, chatMessages: [...prev.chatMessages, message] }));
  }, []);

  const clearChat = useCallback(() => {
    setState((prev) => ({ ...prev, chatMessages: [] }));
    toast.success('Conversation cleared');
  }, []);

  const scheduleWorkout = useCallback((item: Omit<ScheduledWorkout, 'id'>) => {
    setState((prev) => ({ ...prev, scheduledWorkouts: [...prev.scheduledWorkouts, { ...item, id: uid('sched') }] }));
    toast.success('Workout scheduled');
  }, []);

  const updateScheduledWorkout = useCallback((id: string, patch: Partial<ScheduledWorkout>) => {
    setState((prev) => ({
      ...prev,
      scheduledWorkouts: prev.scheduledWorkouts.map((s) => s.id === id ? { ...s, ...patch } : s),
    }));
  }, []);

  const removeScheduledWorkout = useCallback((id: string) => {
    setState((prev) => ({ ...prev, scheduledWorkouts: prev.scheduledWorkouts.filter((s) => s.id !== id) }));
    toast.success('Schedule entry removed');
  }, []);

  const setSteps = useCallback((date: string, steps: number) => {
    setState((prev) => ({ ...prev, steps: { ...prev.steps, [date]: steps } }));
  }, []);

  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const unlockAchievement = useCallback((id: string) => {
    setState((prev) => (prev.achievements.includes(id) ? prev : { ...prev, achievements: [...prev.achievements, id] }));
  }, []);

  const resetDemoData = useCallback(() => {
    const next = createDemoState();
    writeJSON(SESSION_KEY, 'demo-user');
    persist(next);
    toast.success('Demo data restored');
  }, [persist]);

  const subscribe = useCallback((plan: PlanId, cycle: BillingCycle, email?: string) => {
    const owner = email?.trim().toLowerCase() || state.user?.email;
    if (!owner) {
      toast.error('Sign in before activating a plan.');
      return;
    }
    const next = createSubscription(plan, cycle);
    next.accountEmail = owner;
    setState((prev) => (prev.user?.email === owner ? { ...prev, subscription: next } : prev));
    toast.success(`${plan === 'free' ? 'Free plan activated' : `${plan === 'pro' ? 'Pro' : 'Elite'} subscription activated`} 🎉`);
  }, [state.user?.email]);

  const addPendingEntitlement = useCallback((plan: PlanId, cycle: BillingCycle, email: string, reference?: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return;
    const pending = readJSON<PendingEntitlement[]>(PENDING_KEY, []);
    writeJSON(PENDING_KEY, [
      ...pending.filter((p) => p.email !== normalized),
      { id: uid('entitlement'), plan, cycle, email: normalized, reference, createdAt: new Date().toISOString() },
    ]);
  }, []);

  const cancelSubscription = useCallback(() => {
    if (!state.subscription) return;
    const next: Subscription = { ...state.subscription, status: 'canceled' };
    setState((prev) => ({ ...prev, subscription: next }));
    toast.success('Subscription canceled. You can resubscribe anytime.');
  }, [state.subscription]);

  const subscribeNewsletter = useCallback((email: string) => {
    const next: NewsletterSubscription = { email: email.trim().toLowerCase(), subscribedAt: new Date().toISOString() };
    setState((prev) => ({ ...prev, newsletter: next }));
    if (!state.user) writeJSON(GUEST_NEWSLETTER_KEY, next);
    toast.success('You’re on the list! Watch your inbox for training tips.');
  }, [state.user]);

  const unsubscribeNewsletter = useCallback(() => {
    setState((prev) => ({ ...prev, newsletter: null }));
    if (!state.user) localStorage.removeItem(GUEST_NEWSLETTER_KEY);
    toast.success('Newsletter subscription removed');
  }, [state.user]);

  const setAIModel = useCallback((model: string) => {
    setState((prev) => ({ ...prev, aiModel: model }));
    toast.success(`AI model set to ${model}`);
  }, []);

  const setVoiceResponses = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, voiceResponses: enabled }));
    toast.success(enabled ? 'Voice responses enabled' : 'Voice responses disabled');
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    state, user: state.user, isAuthenticated: Boolean(state.user),
    login, register, googleLogin, logout, completeOnboarding, updateProfile,
    generatePlan, regeneratePlan, updateWorkoutDay, logWorkout,
    addFoodEntry, removeFoodEntry, generateMealPlan: generateMealPlanAction, replaceMeal, toggleMealComplete, addCustomMeal,
    addWater, removeLastWater, logWeight, removeWeight, setGoalWeight,
    addMessage, clearChat, scheduleWorkout, updateScheduledWorkout, removeScheduledWorkout,
    setSteps, setTheme, unlockAchievement, resetDemoData,
    subscribe, addPendingEntitlement, cancelSubscription, subscribeNewsletter, unsubscribeNewsletter,
    setAIModel, setVoiceResponses,
    newsletterEmail: state.user ? state.newsletter?.email ?? null : readJSON<NewsletterSubscription | null>(GUEST_NEWSLETTER_KEY, null)?.email ?? null,
  }), [state, login, register, googleLogin, logout, completeOnboarding, updateProfile, generatePlan,
    regeneratePlan, updateWorkoutDay, logWorkout, addFoodEntry, removeFoodEntry, generateMealPlanAction,
    replaceMeal, toggleMealComplete, addCustomMeal, addWater, removeLastWater, logWeight, removeWeight,
    setGoalWeight, addMessage, clearChat, scheduleWorkout, updateScheduledWorkout, removeScheduledWorkout,
    setSteps, setTheme, unlockAchievement, resetDemoData,
    subscribe, addPendingEntitlement, cancelSubscription, subscribeNewsletter, unsubscribeNewsletter,
    setAIModel, setVoiceResponses]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export type { AppContextValue };
