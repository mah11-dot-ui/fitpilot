import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Bot, CalendarDays, Check, Crown, Dumbbell, LogOut, Mail, MapPin, Mic, Moon, Palette,
  RotateCcw, Ruler, Save, ShieldCheck, Sparkles, Sun, Target, User, Utensils,
  type LucideIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '@/store/AppContext';
import { PageHeader } from '@/components/common/PageHeader';
import { FormInput, FormSelect } from '@/components/common/FormInput';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { fetchAIModels, type AIModel } from '@/lib/ai';
import { cn, genderLabels, goalLabels, initials, levelLabels, prettyDate } from '@/lib/utils';
import type {
  DietaryPreference, Equipment, FitnessLevel, Gender, PrimaryGoal,
  UserProfile, WorkoutLocation,
} from '@/types';

const EQUIPMENT_OPTIONS: Equipment[] = [
  'Bodyweight', 'Dumbbells', 'Barbell', 'Kettlebell', 'Resistance Band',
  'Machine', 'Pull-up Bar', 'Yoga Mat', 'Jump Rope',
];
const LOCATION_OPTIONS: Array<{ value: WorkoutLocation; label: string }> = [
  { value: 'home', label: 'Home' },
  { value: 'gym', label: 'Gym' },
  { value: 'outdoors', label: 'Outdoors' },
];
const DIET_OPTIONS: Array<{ value: DietaryPreference; label: string }> = [
  { value: 'none', label: 'No restriction' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'high-protein', label: 'High protein' },
];

interface SectionProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  children: ReactNode;
  onSave?: () => void;
  saveLabel?: string;
  className?: string;
}

function Section({ icon: Icon, title, description, children, onSave, saveLabel, className }: SectionProps) {
  return (
    <section className={cn('card-surface p-5', className)}>
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
        </div>
      </div>
      {children}
      {onSave && (
        <div className="mt-5 flex justify-end border-t border-white/5 pt-4">
          <button onClick={onSave} className="btn-lime !py-2 text-xs sm:text-sm"><Save className="h-4 w-4" /> {saveLabel ?? 'Save changes'}</button>
        </div>
      )}
    </section>
  );
}

interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}

function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[.02] p-3 text-left transition hover:bg-white/[.04]"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-gray-500">{description}</span>}
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-lime-400' : 'bg-white/15'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
      </span>
    </button>
  );
}

export function SettingsPage() {
  const { state, user, updateProfile, setTheme, resetDemoData, logout, setAIModel, setVoiceResponses } = useApp();
  const navigate = useNavigate();
  const [models, setModels] = useState<AIModel[]>([]);
  const [modelsLive, setModelsLive] = useState(false);

  const [personal, setPersonal] = useState({
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    age: String(user?.age ?? ''),
    gender: (user?.gender ?? 'prefer-not') as Gender,
    height: String(user?.height ?? ''),
  });
  const [goals, setGoals] = useState({
    primaryGoal: (user?.primaryGoal ?? 'improve-health') as PrimaryGoal,
    fitnessLevel: (user?.fitnessLevel ?? 'beginner') as FitnessLevel,
    targetWeight: String(user?.targetWeight ?? ''),
    workoutDays: String(user?.workoutDays ?? 3),
    sessionDuration: String(user?.sessionDuration ?? 30),
  });
  const [body, setBody] = useState({ currentWeight: String(user?.currentWeight ?? '') });
  const [location, setLocation] = useState<WorkoutLocation>(user?.workoutLocation ?? 'home');
  const [equipment, setEquipment] = useState<Equipment[]>(user?.equipment ?? []);
  const [nutrition, setNutrition] = useState({
    dietaryPreference: (user?.dietaryPreference ?? 'none') as DietaryPreference,
    foodAllergies: user?.foodAllergies ?? '',
  });
  const [resetOpen, setResetOpen] = useState(false);
  const routeLocation = useLocation();

  useEffect(() => {
    if (routeLocation.hash === '#subscription') {
      window.setTimeout(() => document.getElementById('subscription')?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [routeLocation.hash]);

  useEffect(() => {
    let active = true;
    void fetchAIModels().then(({ models: list, live }) => {
      if (active) { setModels(list); setModelsLive(live); }
    });
    return () => { active = false; };
  }, []);

  if (!user) return null;

  const isDark = state.theme === 'dark';
  const genderOptions = Object.entries(genderLabels).map(([value, label]) => ({ value, label }));
  const goalOptions = Object.entries(goalLabels).map(([value, label]) => ({ value, label }));
  const levelOptions = Object.entries(levelLabels).map(([value, label]) => ({ value, label }));

  const savePersonal = () => {
    if (!personal.fullName.trim() || !personal.email.trim()) {
      toast.error('Full name and email are required');
      return;
    }
    updateProfile({
      fullName: personal.fullName.trim(),
      email: personal.email.trim(),
      age: personal.age ? Number(personal.age) : undefined,
      gender: personal.gender,
      height: personal.height ? Number(personal.height) : undefined,
    });
  };

  const saveGoals = () => {
    const days = Number(goals.workoutDays);
    const session = Number(goals.sessionDuration);
    if (days < 1 || days > 7 || session < 10 || session > 240) {
      toast.error('Choose 1–7 workout days and a 10–240 minute session');
      return;
    }
    updateProfile({
      primaryGoal: goals.primaryGoal,
      fitnessLevel: goals.fitnessLevel,
      targetWeight: goals.targetWeight ? Number(goals.targetWeight) : undefined,
      workoutDays: days,
      sessionDuration: session,
    });
  };

  const saveBody = () => {
    const weight = Number(body.currentWeight);
    if (!weight || weight <= 0 || weight > 500) {
      toast.error('Enter a valid current weight');
      return;
    }
    updateProfile({ currentWeight: weight });
  };

  const savePreferences = () => updateProfile({ workoutLocation: location, equipment });
  const saveNutrition = () => updateProfile({
    dietaryPreference: nutrition.dietaryPreference,
    foodAllergies: nutrition.foodAllergies.trim(),
  });

  const toggleNotification = (key: keyof UserProfile['notifications']) => {
    updateProfile({ notifications: { ...user.notifications, [key]: !user.notifications[key] } });
  };

  const handleLogout = () => {
    logout();
    toast.success('You have been signed out');
    navigate('/');
  };

  const toggleEquipment = (item: Equipment) => {
    setEquipment((prev) => prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Make it yours"
        title="Settings"
        subtitle="Manage your profile, goals, preferences and account from one place."
      />

      {/* PROFILE HEADER */}
      <div className="card-surface mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-400 to-emerald-500 font-display text-xl font-bold text-gray-900">
          {initials(user.fullName) || 'FP'}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-xl font-bold">{user.fullName}</h2>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-gray-400"><Mail className="h-4 w-4" /> {user.email}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip"><User className="h-3.5 w-3.5 text-lime-400" /> {levelLabels[user.fitnessLevel]}</span>
            <span className="chip"><Target className="h-3.5 w-3.5 text-lime-400" /> {goalLabels[user.primaryGoal]}</span>
            <span className="chip"><CalendarDays className="h-3.5 w-3.5 text-lime-400" /> Member since {prettyDate(user.createdAt.slice(0, 10), { month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        <span className="chip self-start sm:self-center"><ShieldCheck className="h-3.5 w-3.5 text-lime-400" /> {user.onboardingComplete ? 'Profile complete' : 'Setup incomplete'}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section icon={Crown} title="Subscription" description="Manage your plan, billing and newsletter." className="lg:col-span-2">
          <SubscriptionCard />
        </Section>

        <Section icon={User} title="Personal Information" description="The basics we use to personalise your experience." onSave={savePersonal}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="Full name" value={personal.fullName} onChange={(e) => setPersonal({ ...personal, fullName: e.target.value })} placeholder="Your name" />
            <FormInput label="Email address" type="email" value={personal.email} onChange={(e) => setPersonal({ ...personal, email: e.target.value })} placeholder="you@example.com" />
            <FormInput label="Age" type="number" min="10" max="120" value={personal.age} onChange={(e) => setPersonal({ ...personal, age: e.target.value })} placeholder="e.g. 29" />
            <FormSelect label="Gender" value={personal.gender} onChange={(e) => setPersonal({ ...personal, gender: e.target.value as Gender })} options={genderOptions} />
            <div className="sm:col-span-2">
              <FormInput label="Height (cm)" type="number" min="100" max="250" value={personal.height} onChange={(e) => setPersonal({ ...personal, height: e.target.value })} placeholder="e.g. 178" />
            </div>
          </div>
        </Section>

        <Section icon={Target} title="Fitness Goals" description="Tell us where you are headed and we will tailor your plan." onSave={saveGoals}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect label="Primary goal" value={goals.primaryGoal} onChange={(e) => setGoals({ ...goals, primaryGoal: e.target.value as PrimaryGoal })} options={goalOptions} />
            <FormSelect label="Fitness level" value={goals.fitnessLevel} onChange={(e) => setGoals({ ...goals, fitnessLevel: e.target.value as FitnessLevel })} options={levelOptions} />
            <FormInput label="Target weight (kg)" type="number" step="0.1" min="1" max="500" value={goals.targetWeight} onChange={(e) => setGoals({ ...goals, targetWeight: e.target.value })} placeholder="e.g. 72" />
            <FormInput label="Workout days / week" type="number" min="1" max="7" value={goals.workoutDays} onChange={(e) => setGoals({ ...goals, workoutDays: e.target.value })} />
            <div className="sm:col-span-2">
              <FormInput label="Session duration (minutes)" type="number" min="10" max="240" value={goals.sessionDuration} onChange={(e) => setGoals({ ...goals, sessionDuration: e.target.value })} />
            </div>
          </div>
        </Section>

        <Section icon={Ruler} title="Body Measurements" description="Keep your current weight up to date for accurate targets." onSave={saveBody}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="Current weight (kg)" type="number" step="0.1" min="1" max="500" value={body.currentWeight} onChange={(e) => setBody({ currentWeight: e.target.value })} placeholder="e.g. 78.4" />
            <div className="rounded-xl border border-white/5 bg-white/[.02] p-3">
              <p className="text-xs font-medium text-gray-400">Target weight</p>
              <p className="mt-1 font-display text-lg font-bold">{user.targetWeight ? `${user.targetWeight} kg` : 'Not set'}</p>
              <p className="mt-0.5 text-[11px] text-gray-500">Update it in Fitness Goals</p>
            </div>
          </div>
        </Section>

        <Section icon={Dumbbell} title="Workout Preferences" description="Where you train and the equipment you can use." onSave={savePreferences}>
          <div className="space-y-4">
            <FormSelect
              label="Workout location"
              value={location}
              onChange={(e) => setLocation(e.target.value as WorkoutLocation)}
              options={LOCATION_OPTIONS}
            />
            <div>
              <p className="label-dark">Available equipment</p>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((item) => {
                  const active = equipment.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleEquipment(item)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                        active ? 'border-lime-400/50 bg-lime-400/15 text-lime-300' : 'border-white/10 bg-white/5 text-gray-400 hover:text-white',
                      )}
                    >
                      {active && <Check className="h-3.5 w-3.5" />} {item}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-gray-500">{equipment.length} selected</p>
            </div>
          </div>
        </Section>

        <Section icon={Utensils} title="Nutrition Preferences" description="Help us suggest meals that fit the way you eat." onSave={saveNutrition}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              label="Dietary preference"
              value={nutrition.dietaryPreference}
              onChange={(e) => setNutrition({ ...nutrition, dietaryPreference: e.target.value as DietaryPreference })}
              options={DIET_OPTIONS}
            />
            <FormInput label="Food allergies" value={nutrition.foodAllergies} onChange={(e) => setNutrition({ ...nutrition, foodAllergies: e.target.value })} placeholder="e.g. peanuts, shellfish" />
          </div>
        </Section>

        <Section icon={Bell} title="Notifications" description="Choose what you want to hear about. Changes save instantly.">
          <div className="space-y-2">
            <Toggle label="Workout reminders" description="Nudge me to train on scheduled days" checked={user.notifications.workoutReminders} onChange={() => toggleNotification('workoutReminders')} />
            <Toggle label="Meal reminders" description="Remind me to log my meals" checked={user.notifications.mealReminders} onChange={() => toggleNotification('mealReminders')} />
            <Toggle label="Weekly report" description="Summarise my progress each week" checked={user.notifications.weeklyReport} onChange={() => toggleNotification('weeklyReport')} />
            <Toggle label="Achievements" description="Celebrate milestones as I reach them" checked={user.notifications.achievements} onChange={() => toggleNotification('achievements')} />
          </div>
        </Section>

        <Section icon={Bot} title="AI Coach & Voice" description="Choose the Gemini model and how your coach responds." className="lg:col-span-2">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <FormSelect
                label="Gemini model"
                value={state.aiModel}
                onChange={(e) => setAIModel(e.target.value)}
                options={models.map((m) => ({ value: m.id, label: m.name }))}
                hint={modelsLive ? 'Loaded from your Gemini API key (server-side).' : 'Using built-in model list. Add GEMINI_API_KEY to the backend to load live models.'}
              />
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-500"><Sparkles className="h-3.5 w-3.5 text-lime-400" /> {models.find((m) => m.id === state.aiModel)?.description ?? 'Fast, balanced everyday coach'}</p>
            </div>
            <div className="space-y-3">
              <Toggle label="Spoken responses" description="Read coach replies aloud using your device speech engine." checked={state.voiceResponses} onChange={() => setVoiceResponses(!state.voiceResponses)} />
              <p className="flex items-center gap-1.5 rounded-lg bg-base-300/40 p-3 text-[11px] text-gray-400"><Mic className="h-3.5 w-3.5 text-sky-400" /> Voice input is available in the AI Coach page in browsers that support speech recognition (Chrome, Edge).</p>
            </div>
          </div>
        </Section>

        <Section icon={Palette} title="Theme Settings" description="Pick the look that feels right for you." className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => setTheme('dark')}
              className={cn('flex items-center gap-3 rounded-xl border p-4 text-left transition', isDark ? 'border-lime-400/50 bg-lime-400/10' : 'border-white/10 bg-white/[.02] hover:bg-white/[.05]')}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lime-400"><Moon className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Dark mode</span>
                <span className="block text-xs text-gray-500">Easy on the eyes during late sessions</span>
              </span>
              {isDark && <Check className="h-5 w-5 text-lime-400" />}
            </button>
            <button
              onClick={() => setTheme('light')}
              className={cn('flex items-center gap-3 rounded-xl border p-4 text-left transition', !isDark ? 'border-lime-400/50 bg-lime-400/10' : 'border-white/10 bg-white/[.02] hover:bg-white/[.05]')}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><Sun className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Light mode</span>
                <span className="block text-xs text-gray-500">Bright and clear for daytime use</span>
              </span>
              {!isDark && <Check className="h-5 w-5 text-lime-400" />}
            </button>
          </div>
        </Section>

        <Section icon={ShieldCheck} title="Account Settings" description="Manage your session and demo data." className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-3">
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.02] p-4 text-left transition hover:bg-white/[.05]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400">{isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Switch theme</span>
                <span className="block text-xs text-gray-500">Currently {isDark ? 'dark' : 'light'}</span>
              </span>
            </button>
            <button
              onClick={() => setResetOpen(true)}
              className="flex items-center gap-3 rounded-xl border border-orange-400/20 bg-orange-400/5 p-4 text-left transition hover:bg-orange-400/10"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400"><RotateCcw className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Reset demo data</span>
                <span className="block text-xs text-gray-500">Restore the original sample profile</span>
              </span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-xl border border-error/20 bg-error/5 p-4 text-left transition hover:bg-error/10"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-error/10 text-error"><LogOut className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Log out</span>
                <span className="block text-xs text-gray-500">Sign out of this device</span>
              </span>
            </button>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-500"><MapPin className="h-3.5 w-3.5" /> Training location: <span className="capitalize">{user.workoutLocation}</span></p>
        </Section>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => resetDemoData()}
        title="Reset demo data?"
        message="This replaces your current workouts, weight entries and preferences with the original FitPilot demo data. Any changes you made will be lost."
        confirmLabel="Reset data"
      />
    </div>
  );
}
