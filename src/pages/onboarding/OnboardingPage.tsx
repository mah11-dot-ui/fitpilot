import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  Cake,
  CalendarDays,
  Check,
  CircleAlert,
  Clock,
  Dumbbell,
  HeartPulse,
  Home,
  Leaf,
  Moon,
  Ruler,
  Scale,
  Sparkles,
  Target,
  Trees,
  Trophy,
  UtensilsCrossed,
  User,
} from 'lucide-react';
import { FormInput, FormTextarea } from '@/components/common/FormInput';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Logo } from '@/components/layout/Logo';
import { useApp } from '@/store/AppContext';
import type {
  ActivityLevel,
  DietaryPreference,
  Equipment,
  FitnessLevel,
  Gender,
  PrimaryGoal,
  UserProfile,
  WorkoutLocation,
} from '@/types';
import { activityLabels, cn, genderLabels, goalLabels, levelLabels } from '@/lib/utils';

const GENDERS: Gender[] = ['male', 'female', 'other', 'prefer-not'];
const LEVELS: FitnessLevel[] = ['beginner', 'intermediate', 'advanced'];
const GOALS: PrimaryGoal[] = ['lose-weight', 'build-muscle', 'improve-endurance', 'maintain-fitness', 'improve-health'];
const LOCATIONS: WorkoutLocation[] = ['home', 'gym', 'outdoors'];
const EQUIPMENT_OPTIONS: Equipment[] = [
  'Bodyweight', 'Dumbbells', 'Barbell', 'Kettlebell', 'Resistance Band',
  'Machine', 'Pull-up Bar', 'Yoga Mat', 'Jump Rope',
];
const SESSION_DURATIONS = [15, 30, 45, 60, 90];
const DIETS: DietaryPreference[] = ['none', 'vegetarian', 'vegan', 'high-protein'];
const ACTIVITY_LEVELS: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very-active'];

const STEPS = [
  { label: 'Basics', icon: User },
  { label: 'Body', icon: Scale },
  { label: 'Fitness', icon: Dumbbell },
  { label: 'Schedule', icon: CalendarDays },
  { label: 'Lifestyle', icon: UtensilsCrossed },
];

const levelDescriptions: Record<FitnessLevel, string> = {
  beginner: 'New to training or getting back into it',
  intermediate: 'Comfortable with regular workouts',
  advanced: 'Experienced and training consistently',
};

const goalDescriptions: Record<PrimaryGoal, string> = {
  'lose-weight': 'Burn fat and slim down steadily',
  'build-muscle': 'Build strength and lean muscle',
  'improve-endurance': 'Boost stamina and heart health',
  'maintain-fitness': 'Stay consistent and keep your results',
  'improve-health': 'Feel better, move better, live better',
};

const locationDescriptions: Record<WorkoutLocation, string> = {
  home: 'Train in your own space',
  gym: 'Fully equipped gym access',
  outdoors: 'Parks, trails and fresh air',
};

const dietDescriptions: Record<DietaryPreference, string> = {
  none: 'No restrictions — include everything',
  vegetarian: 'No meat or fish',
  vegan: 'Fully plant-based',
  'high-protein': 'Extra protein-focused meals',
};

const goalIcons: Record<PrimaryGoal, ReactNode> = {
  'lose-weight': <Scale className="h-4 w-4" />,
  'build-muscle': <Dumbbell className="h-4 w-4" />,
  'improve-endurance': <Activity className="h-4 w-4" />,
  'maintain-fitness': <Target className="h-4 w-4" />,
  'improve-health': <HeartPulse className="h-4 w-4" />,
};

const levelIcons: Record<FitnessLevel, ReactNode> = {
  beginner: <Sparkles className="h-4 w-4" />,
  intermediate: <Target className="h-4 w-4" />,
  advanced: <Trophy className="h-4 w-4" />,
};

const locationIcons: Record<WorkoutLocation, ReactNode> = {
  home: <Home className="h-4 w-4" />,
  gym: <Building2 className="h-4 w-4" />,
  outdoors: <Trees className="h-4 w-4" />,
};

const dietIcons: Record<DietaryPreference, ReactNode> = {
  none: <UtensilsCrossed className="h-4 w-4" />,
  vegetarian: <Leaf className="h-4 w-4" />,
  vegan: <Leaf className="h-4 w-4" />,
  'high-protein': <Dumbbell className="h-4 w-4" />,
};

function StepHeading({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400 shadow-glow">
        {icon}
      </span>
      <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      <p className="muted mt-1.5 leading-relaxed">{subtitle}</p>
    </div>
  );
}

function ChoiceButton({
  active,
  onClick,
  icon,
  title,
  subtitle,
  compact = false,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  title: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl border text-left transition-all duration-200',
        compact ? 'p-3' : 'p-3.5 sm:p-4',
        active
          ? 'border-lime-400/70 bg-lime-400/10 shadow-glow'
          : 'border-white/10 bg-base-300/40 hover:border-lime-400/30 hover:bg-white/5',
      )}
    >
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
          active ? 'bg-lime-400 text-base-100' : 'bg-white/5 text-gray-400 group-hover:text-lime-300',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-snug">{title}</span>
        {subtitle && <span className="mt-0.5 block text-xs leading-snug text-gray-400">{subtitle}</span>}
      </span>
      <span
        className={cn(
          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
          active ? 'border-lime-400 bg-lime-400 text-base-100' : 'border-white/20',
        )}
      >
        {active && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
    </button>
  );
}

export function OnboardingPage() {
  const { user, completeOnboarding } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generating, setGenerating] = useState(false);
  const [planReady, setPlanReady] = useState(false);
  const timerRef = useRef<number | null>(null);

  const [data, setData] = useState<Partial<UserProfile>>(() => ({
    fullName: user?.fullName ?? '',
    age: user?.age,
    gender: user?.gender,
    height: user?.height,
    currentWeight: user?.currentWeight,
    targetWeight: user?.targetWeight,
    fitnessLevel: user?.fitnessLevel ?? 'beginner',
    primaryGoal: user?.primaryGoal ?? 'improve-health',
    workoutLocation: user?.workoutLocation ?? 'home',
    equipment: user?.equipment ?? ['Bodyweight'],
    workoutDays: user?.workoutDays ?? 3,
    sessionDuration: user?.sessionDuration ?? 30,
    dietaryPreference: user?.dietaryPreference ?? 'none',
    foodAllergies: user?.foodAllergies ?? '',
    sleepDuration: user?.sleepDuration ?? 8,
    activityLevel: user?.activityLevel ?? 'moderate',
  }));

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (planReady && user?.onboardingComplete) navigate('/app', { replace: true });
  }, [planReady, user?.onboardingComplete, navigate]);

  const setField = <K extends keyof UserProfile>(key: K, value: UserProfile[K] | undefined) => {
    setData((prev) => ({ ...prev, [key]: value }) as Partial<UserProfile>);
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const toggleEquipment = (item: Equipment) => {
    const current = data.equipment ?? [];
    setField('equipment', current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item]);
  };

  const validateStep = (current: number) => {
    const next: Record<string, string> = {};

    if (current === 0) {
      if (!data.fullName?.trim() || data.fullName.trim().length < 2) next.fullName = 'Please enter your full name';
      if (data.age === undefined || !Number.isFinite(data.age) || data.age < 13 || data.age > 100) {
        next.age = 'Enter an age between 13 and 100';
      }
    }

    if (current === 1) {
      if (!data.height || data.height < 100 || data.height > 250) next.height = 'Enter your height in cm (100–250)';
      if (!data.currentWeight || data.currentWeight < 30 || data.currentWeight > 300) {
        next.currentWeight = 'Enter your weight in kg (30–300)';
      }
      if (data.targetWeight !== undefined && (data.targetWeight < 30 || data.targetWeight > 300)) {
        next.targetWeight = 'Enter a valid target weight (30–300 kg)';
      }
    }

    if (current === 2) {
      if (!data.fitnessLevel) next.fitnessLevel = 'Choose your fitness level';
      if (!data.primaryGoal) next.primaryGoal = 'Choose your primary goal';
      if (!data.workoutLocation) next.workoutLocation = 'Choose where you prefer to train';
    }

    if (current === 3) {
      if (!data.equipment?.length) next.equipment = 'Select at least one option — Bodyweight is fine';
      if (!data.workoutDays || data.workoutDays < 2 || data.workoutDays > 7) next.workoutDays = 'Choose between 2 and 7 days';
      if (!data.sessionDuration) next.sessionDuration = 'Choose a session length';
    }

    if (current === 4) {
      if (!data.dietaryPreference) next.dietaryPreference = 'Choose a dietary preference';
      if (data.sleepDuration === undefined || data.sleepDuration < 3 || data.sleepDuration > 12) {
        next.sleepDuration = 'Enter your average sleep (3–12 hours)';
      }
      if (!data.activityLevel) next.activityLevel = 'Choose your activity level';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error('Please check the highlighted fields');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setErrors({});
    setStep((current) => Math.max(current - 1, 0));
  };

  const handleFinish = () => {
    if (generating || !validateStep(step)) return;
    setGenerating(true);
    timerRef.current = window.setTimeout(() => {
      completeOnboarding({
        fullName: (data.fullName ?? '').trim(),
        age: data.age,
        gender: data.gender,
        height: data.height,
        currentWeight: data.currentWeight,
        targetWeight: data.targetWeight,
        fitnessLevel: data.fitnessLevel ?? 'beginner',
        primaryGoal: data.primaryGoal ?? 'improve-health',
        workoutLocation: data.workoutLocation ?? 'home',
        equipment: data.equipment ?? ['Bodyweight'],
        workoutDays: data.workoutDays ?? 3,
        sessionDuration: data.sessionDuration ?? 30,
        dietaryPreference: data.dietaryPreference ?? 'none',
        foodAllergies: data.foodAllergies ?? '',
        sleepDuration: data.sleepDuration ?? 8,
        activityLevel: data.activityLevel ?? 'moderate',
      });
      setGenerating(false);
      setPlanReady(true);
    }, 700);
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="animate-fade-in">
            <StepHeading
              icon={<User className="h-5 w-5" />}
              title="Let's start with the basics"
              subtitle="Tell us a little about yourself so we can shape your plan around you."
            />
            <div className="space-y-5">
              <FormInput
                id="fullName"
                label="Full name"
                placeholder="Alex Morgan"
                autoComplete="name"
                icon={<User className="h-4 w-4" />}
                value={data.fullName ?? ''}
                onChange={(event) => setField('fullName', event.target.value)}
                error={errors.fullName}
              />
              <FormInput
                id="age"
                label="Age"
                type="number"
                inputMode="numeric"
                min={13}
                max={100}
                placeholder="e.g. 28"
                icon={<Cake className="h-4 w-4" />}
                value={data.age ?? ''}
                onChange={(event) => setField('age', event.target.value === '' ? undefined : Number(event.target.value))}
                error={errors.age}
              />
              <div>
                <label className="label-dark">
                  Gender <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {GENDERS.map((gender) => (
                    <ChoiceButton
                      key={gender}
                      compact
                      active={data.gender === gender}
                      onClick={() => setField('gender', gender)}
                      icon={<User className="h-4 w-4" />}
                      title={genderLabels[gender]}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="animate-fade-in">
            <StepHeading
              icon={<Scale className="h-5 w-5" />}
              title="Your body metrics"
              subtitle="We use these to estimate calorie, protein and hydration targets."
            />
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormInput
                  id="height"
                  label="Height (cm)"
                  type="number"
                  inputMode="numeric"
                  min={100}
                  max={250}
                  placeholder="e.g. 175"
                  icon={<Ruler className="h-4 w-4" />}
                  value={data.height ?? ''}
                  onChange={(event) => setField('height', event.target.value === '' ? undefined : Number(event.target.value))}
                  error={errors.height}
                />
                <FormInput
                  id="currentWeight"
                  label="Current weight (kg)"
                  type="number"
                  inputMode="decimal"
                  min={30}
                  max={300}
                  placeholder="e.g. 72"
                  icon={<Scale className="h-4 w-4" />}
                  value={data.currentWeight ?? ''}
                  onChange={(event) => setField('currentWeight', event.target.value === '' ? undefined : Number(event.target.value))}
                  error={errors.currentWeight}
                />
              </div>
              <FormInput
                id="targetWeight"
                label="Target weight (kg) — optional"
                type="number"
                inputMode="decimal"
                min={30}
                max={300}
                placeholder="e.g. 65"
                icon={<Target className="h-4 w-4" />}
                hint="Leave this blank if you're focusing on strength or health instead."
                value={data.targetWeight ?? ''}
                onChange={(event) => setField('targetWeight', event.target.value === '' ? undefined : Number(event.target.value))}
                error={errors.targetWeight}
              />
              <div className="flex items-start gap-3 rounded-xl border border-sky-400/20 bg-sky-400/5 p-4 text-sm text-gray-300">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <p>All of your data is stored locally on this device. You can update these numbers any time in Settings.</p>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="animate-fade-in">
            <StepHeading
              icon={<Dumbbell className="h-5 w-5" />}
              title="Your fitness profile"
              subtitle="This is how we match exercises and intensity to your experience."
            />
            <div className="space-y-6">
              <div>
                <label className="label-dark">Fitness level</label>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {LEVELS.map((level) => (
                    <ChoiceButton
                      key={level}
                      active={data.fitnessLevel === level}
                      onClick={() => setField('fitnessLevel', level)}
                      icon={levelIcons[level]}
                      title={levelLabels[level]}
                      subtitle={levelDescriptions[level]}
                    />
                  ))}
                </div>
                {errors.fitnessLevel && <p className="mt-1.5 text-xs text-error">{errors.fitnessLevel}</p>}
              </div>

              <div>
                <label className="label-dark">Primary goal</label>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {GOALS.map((goal) => (
                    <ChoiceButton
                      key={goal}
                      active={data.primaryGoal === goal}
                      onClick={() => setField('primaryGoal', goal)}
                      icon={goalIcons[goal]}
                      title={goalLabels[goal]}
                      subtitle={goalDescriptions[goal]}
                    />
                  ))}
                </div>
                {errors.primaryGoal && <p className="mt-1.5 text-xs text-error">{errors.primaryGoal}</p>}
              </div>

              <div>
                <label className="label-dark">Workout location</label>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {LOCATIONS.map((location) => (
                    <ChoiceButton
                      key={location}
                      active={data.workoutLocation === location}
                      onClick={() => setField('workoutLocation', location)}
                      icon={locationIcons[location]}
                      title={location === 'home' ? 'At home' : location === 'gym' ? 'At a gym' : 'Outdoors'}
                      subtitle={locationDescriptions[location]}
                    />
                  ))}
                </div>
                {errors.workoutLocation && <p className="mt-1.5 text-xs text-error">{errors.workoutLocation}</p>}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="animate-fade-in">
            <StepHeading
              icon={<CalendarDays className="h-5 w-5" />}
              title="Schedule & equipment"
              subtitle="Tell us what you have access to and how much time you can commit."
            />
            <div className="space-y-6">
              <div>
                <label className="label-dark">
                  Available equipment <span className="font-normal text-gray-500">(select all that apply)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {EQUIPMENT_OPTIONS.map((item) => {
                    const active = data.equipment?.includes(item) ?? false;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleEquipment(item)}
                        className={cn(
                          'chip !px-4 !py-2 text-sm transition-all',
                          active
                            ? 'border-lime-400/60 bg-lime-400/15 text-lime-300 shadow-glow'
                            : 'hover:border-lime-400/30 hover:text-lime-300',
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {item}
                      </button>
                    );
                  })}
                </div>
                {errors.equipment && <p className="mt-2 text-xs text-error">{errors.equipment}</p>}
              </div>

              <div className="rounded-xl border border-white/10 bg-base-300/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="label-dark !mb-0 flex items-center gap-2" htmlFor="workoutDays">
                    <CalendarDays className="h-4 w-4 text-lime-400" /> Workout days per week
                  </label>
                  <span className="rounded-full bg-lime-400/15 px-3 py-1 text-sm font-bold text-lime-400">
                    {data.workoutDays ?? 3} {data.workoutDays === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <input
                  id="workoutDays"
                  type="range"
                  min={2}
                  max={7}
                  step={1}
                  value={data.workoutDays ?? 3}
                  onChange={(event) => setField('workoutDays', Number(event.target.value))}
                  className="mt-5 w-full"
                />
                <div className="mt-2 flex justify-between text-xs text-gray-500">
                  <span>2 days</span>
                  <span>7 days</span>
                </div>
                {errors.workoutDays && <p className="mt-2 text-xs text-error">{errors.workoutDays}</p>}
              </div>

              <div>
                <label className="label-dark flex items-center gap-2">
                  <Clock className="h-4 w-4 text-lime-400" /> Session duration
                </label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {SESSION_DURATIONS.map((duration) => {
                    const active = data.sessionDuration === duration;
                    return (
                      <button
                        key={duration}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setField('sessionDuration', duration)}
                        className={cn(
                          'rounded-xl border px-2 py-3 text-center text-sm font-semibold transition-all',
                          active
                            ? 'border-lime-400/70 bg-lime-400/10 text-lime-300 shadow-glow'
                            : 'border-white/10 bg-base-300/40 text-gray-300 hover:border-lime-400/30 hover:text-lime-300',
                        )}
                      >
                        {duration} min
                      </button>
                    );
                  })}
                </div>
                {errors.sessionDuration && <p className="mt-2 text-xs text-error">{errors.sessionDuration}</p>}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="animate-fade-in">
            <StepHeading
              icon={<UtensilsCrossed className="h-5 w-5" />}
              title="Nutrition & lifestyle"
              subtitle="The last step — we'll factor these into your meal plan and daily targets."
            />
            <div className="space-y-6">
              <div>
                <label className="label-dark">Dietary preference</label>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {DIETS.map((diet) => (
                    <ChoiceButton
                      key={diet}
                      active={data.dietaryPreference === diet}
                      onClick={() => setField('dietaryPreference', diet)}
                      icon={dietIcons[diet]}
                      title={diet === 'none' ? 'No preference' : diet === 'high-protein' ? 'High protein' : diet.charAt(0).toUpperCase() + diet.slice(1)}
                      subtitle={dietDescriptions[diet]}
                    />
                  ))}
                </div>
                {errors.dietaryPreference && <p className="mt-1.5 text-xs text-error">{errors.dietaryPreference}</p>}
              </div>

              <FormTextarea
                id="foodAllergies"
                label="Food allergies — optional"
                placeholder="e.g. peanuts, dairy, shellfish — or type 'None'"
                hint="We'll do our best to avoid these in your meal plan."
                value={data.foodAllergies ?? ''}
                onChange={(event) => setField('foodAllergies', event.target.value)}
              />

              <FormInput
                id="sleepDuration"
                label="Sleep duration (hours per night)"
                type="number"
                inputMode="decimal"
                min={3}
                max={12}
                step={0.5}
                placeholder="e.g. 8"
                icon={<Moon className="h-4 w-4" />}
                value={data.sleepDuration ?? ''}
                onChange={(event) => setField('sleepDuration', event.target.value === '' ? undefined : Number(event.target.value))}
                error={errors.sleepDuration}
              />

              <div>
                <label className="label-dark">Activity level</label>
                <div className="grid gap-2.5">
                  {ACTIVITY_LEVELS.map((level) => (
                    <ChoiceButton
                      key={level}
                      compact
                      active={data.activityLevel === level}
                      onClick={() => setField('activityLevel', level)}
                      icon={<Activity className="h-4 w-4" />}
                      title={activityLabels[level]}
                    />
                  ))}
                </div>
                {errors.activityLevel && <p className="mt-1.5 text-xs text-error">{errors.activityLevel}</p>}
              </div>

              <div className="rounded-xl border border-lime-400/20 bg-lime-400/5 p-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-lime-400" />
                  <div>
                    <p className="text-sm font-semibold text-lime-300">You're all set!</p>
                    <p className="muted mt-1">We'll turn your answers into a personalized workout split and nutrition plan.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-base-100 px-4 py-8 text-base-content sm:px-6 sm:py-10">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-lime-400/10 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-2xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Logo to="/" />
          <span className="chip border-lime-400/30 bg-lime-400/10 !px-3.5 !py-1.5 text-lime-300">
            <Sparkles className="h-3.5 w-3.5" /> Personal setup
          </span>
        </div>

        <div className="card-surface p-5 shadow-card sm:p-8">
          {/* Progress indicator */}
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-lime-400">
                Step {step + 1} of {STEPS.length}
              </span>
              <span className="text-xs text-gray-400">{Math.round(((step + 1) / STEPS.length) * 100)}% complete</span>
            </div>
            <div className="flex gap-1.5" aria-hidden="true">
              {STEPS.map((item, index) => (
                <span
                  key={item.label}
                  className={cn('h-1.5 flex-1 rounded-full transition-all duration-300', index <= step ? 'bg-lime-400' : 'bg-white/10')}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-1">
              {STEPS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    disabled={index > step || generating}
                    onClick={() => { if (index < step) { setErrors({}); setStep(index); } }}
                    className={cn(
                      'flex items-center gap-1.5 rounded-md text-[11px] font-medium transition-colors sm:text-xs',
                      index === step
                        ? 'text-lime-400'
                        : index < step
                          ? 'text-gray-300 hover:text-lime-300'
                          : 'cursor-not-allowed text-gray-600',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-h-[420px]">{renderStep()}</div>

          {/* Navigation */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/5 pt-6">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 0 || generating}
              className="btn-outline-lime !px-4 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back</span>
            </button>

            {step < STEPS.length - 1 ? (
              <button type="button" onClick={handleNext} className="btn-lime">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={handleFinish} disabled={generating} className="btn-lime !px-5">
                {generating ? (
                  <><LoadingSpinner size="sm" /> Generating...</>
                ) : (
                  <><Sparkles className="h-4 w-4" /> Generate My Plan</>
                )}
              </button>
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-gray-500">
          Your answers are saved on this device only. You can edit everything later in Settings.
        </p>
      </div>
    </div>
  );
}
