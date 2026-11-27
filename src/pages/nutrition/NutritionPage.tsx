import { useMemo, useState, type ReactNode } from 'react';
import {
  Droplet, Droplets, Flame, Info, Leaf, Plus, RefreshCw, Search,
  Sparkles, Target, Trash2, Utensils, Wheat, Dumbbell,
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import toast from 'react-hot-toast';
import type { FoodItem } from '@/types';
import { useApp } from '@/store/AppContext';
import { meals, quickFoods } from '@/data/meals';
import { weeklyActivity } from '@/data/achievements';
import { nutritionDisclaimer } from '@/lib/nutrition';
import { calculateTargets, cn, formatNumber, percent, todayKey, uid } from '@/lib/utils';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { ProgressRing } from '@/components/common/ProgressRing';
import { ChartCard } from '@/components/common/ChartCard';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormInput, FormSelect } from '@/components/common/FormInput';
import { CalorieTracker } from '@/components/nutrition/CalorieTracker';
import { WaterTracker } from '@/components/nutrition/WaterTracker';
import { MealCard } from '@/components/nutrition/MealCard';
import { canAccess } from '@/lib/access';
import { UpgradeGate } from '@/components/subscription/UpgradeGate';
import { useUpgrade } from '@/store/UpgradeContext';

type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

const SLOT_CATEGORY: Record<MealSlot, FoodItem['category']> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

const SLOT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const SERVING_OPTIONS = [0.5, 1, 1.5, 2, 3].map((v) => ({ value: String(v), label: `${v}x` }));

const EMPTY_CUSTOM = {
  name: '', calories: '', protein: '', carbs: '', fat: '', slot: 'breakfast' as MealSlot,
};

interface SearchFood {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  category: FoodItem['category'];
}

function MealSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
        <span className="h-px flex-1 bg-white/5" />
        {title}
        <span className="h-px flex-1 bg-white/5" />
      </h3>
      {children}
    </div>
  );
}

export function NutritionPage() {
  const {
    state, user, generateMealPlan, replaceMeal, toggleMealComplete,
    addCustomMeal, removeFoodEntry, addFoodEntry,
  } = useApp();
  const { requestUpgrade } = useUpgrade();
  const hasMealPlanner = canAccess(state, 'nutritionPlanner');
  const hasDiary = canAccess(state, 'foodDiary');
  const hasCustomMeals = canAccess(state, 'customMeals');
  const hasAnalytics = canAccess(state, 'advancedAnalytics');

  const [customOpen, setCustomOpen] = useState(false);
  const [regenerateOpen, setRegenerateOpen] = useState(false);
  const [custom, setCustom] = useState(EMPTY_CUSTOM);
  const [search, setSearch] = useState('');
  const [selectedFood, setSelectedFood] = useState<SearchFood | null>(null);
  const [servings, setServings] = useState(1);

  const targets = useMemo(() => calculateTargets(user ?? {}), [user]);

  const todayEntries = useMemo(
    () => state.foodDiary.filter((e) => e.date === todayKey()),
    [state.foodDiary],
  );

  const totals = useMemo(
    () => todayEntries.reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        protein: acc.protein + e.protein,
        carbs: acc.carbs + e.carbs,
        fat: acc.fat + e.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    ),
    [todayEntries],
  );

  const allFoods = useMemo<SearchFood[]>(() => [
    ...meals.map((m) => ({
      id: m.id, name: m.name, serving: m.serving, calories: m.calories,
      protein: m.protein, carbs: m.carbs, fat: m.fat, fiber: m.fiber, category: m.category,
    })),
    ...quickFoods.map((q, i) => ({ id: `quick_${i}`, ...q })),
  ], []);

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return allFoods.filter((f) => f.name.toLowerCase().includes(query)).slice(0, 12);
  }, [allFoods, search]);

  const macroData = useMemo(() => {
    const logged = [
      { name: 'Protein', value: totals.protein * 4, color: '#A3E635' },
      { name: 'Carbs', value: totals.carbs * 4, color: '#38bdf8' },
      { name: 'Fat', value: totals.fat * 9, color: '#fb923c' },
    ];
    if (logged.some((d) => d.value > 0)) return logged;
    return [
      { name: 'Protein target', value: targets.protein * 4, color: '#A3E635' },
      { name: 'Carbs target', value: targets.carbs * 4, color: '#38bdf8' },
      { name: 'Fat target', value: targets.fat * 9, color: '#fb923c' },
    ];
  }, [totals, targets]);

  const rings = [
    { label: 'Calories', value: totals.calories, target: targets.calories, color: '#A3E635', unit: '' },
    { label: 'Protein', value: totals.protein, target: targets.protein, color: '#84cc16', unit: 'g' },
    { label: 'Carbs', value: totals.carbs, target: targets.carbs, color: '#38bdf8', unit: 'g' },
    { label: 'Fat', value: totals.fat, target: targets.fat, color: '#fb923c', unit: 'g' },
  ];

  const plan = state.mealPlan;

  const submitCustom = () => {
    const calories = Number(custom.calories);
    if (!custom.name.trim()) {
      toast.error('Please give your meal a name.');
      return;
    }
    if (!Number.isFinite(calories) || calories <= 0) {
      toast.error('Please enter a valid calorie amount.');
      return;
    }
    const meal: FoodItem = {
      id: uid('custom'),
      name: custom.name.trim(),
      image: meals[0].image,
      serving: '1 serving',
      calories,
      protein: Number(custom.protein) || 0,
      carbs: Number(custom.carbs) || 0,
      fat: Number(custom.fat) || 0,
      fiber: 0,
      category: SLOT_CATEGORY[custom.slot],
      tags: ['Custom'],
      prepMinutes: 0,
      ingredients: ['Custom meal'],
    };
    addCustomMeal(meal, custom.slot);
    setCustom(EMPTY_CUSTOM);
    setCustomOpen(false);
  };

  const logSelected = () => {
    if (!selectedFood) return;
    addFoodEntry({
      foodId: selectedFood.id,
      name: selectedFood.name,
      date: todayKey(),
      servings,
      calories: Math.round(selectedFood.calories * servings),
      protein: Math.round(selectedFood.protein * servings),
      carbs: Math.round(selectedFood.carbs * servings),
      fat: Math.round(selectedFood.fat * servings),
      mealType: selectedFood.category,
    });
    setSelectedFood(null);
    setSearch('');
    setServings(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fuel your goals"
        title="Nutrition & Meal Planning"
        subtitle="Personalized targets, a meal plan that fits your preferences, and a simple daily food diary."
        action={(
          <span className="chip !py-2">
            <Target className="h-4 w-4 text-lime-400" />
            {formatNumber(targets.calories)} kcal / day target
          </span>
        )}
      />

      {/* Daily targets */}
      <section>
        <h2 className="mb-3 font-display text-lg font-bold">Daily targets</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Calories" value={formatNumber(targets.calories)} unit="kcal" icon={Flame} sublabel="Daily energy" />
          <StatCard label="Protein" value={targets.protein} unit="g" icon={Dumbbell} accent="lime" sublabel="Muscle repair" />
          <StatCard label="Carbs" value={targets.carbs} unit="g" icon={Wheat} accent="blue" sublabel="Fuel & energy" />
          <StatCard label="Fat" value={targets.fat} unit="g" icon={Droplet} accent="orange" sublabel="Essential fats" />
          <StatCard label="Fiber" value={targets.fiber} unit="g" icon={Leaf} accent="purple" sublabel="Digestive health" />
          <StatCard label="Water" value={(targets.water / 1000).toFixed(1)} unit="L" icon={Droplets} accent="blue" sublabel={`${formatNumber(targets.water)} ml`} />
        </div>
      </section>

      {/* Intake rings */}
      <ChartCard title="Today's intake vs targets" subtitle="Calculated from your food diary" action={<span className="chip">{todayEntries.length} entries today</span>}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {rings.map((r) => (
            <div key={r.label} className="flex flex-col items-center gap-2">
              <ProgressRing
                value={percent(r.value, r.target)}
                size={96}
                stroke={9}
                color={r.color}
                label={formatNumber(r.value)}
                sublabel={`/${formatNumber(r.target)}${r.unit}`}
              />
              <p className="text-xs font-medium text-gray-400">{r.label}</p>
            </div>
          ))}
        </div>
      </ChartCard>

      {/* Trackers */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2"><CalorieTracker targets={targets} /></div>
        <div className="min-w-0"><WaterTracker goal={targets.water} /></div>
      </section>

      {/* Meal plan */}
      {hasMealPlanner ? (
      <section className="card-surface p-4 sm:p-5">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Sparkles className="h-5 w-5 text-lime-400" /> Your meal plan
            </h2>
            <p className="mt-1 text-xs text-gray-400">Built around your goal, dietary preference and allergies.</p>
          </div>
          {plan && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setRegenerateOpen(true)} className="btn-outline-lime !px-3 !py-2 text-xs">
                <RefreshCw className="h-4 w-4" /> Regenerate plan
              </button>
              <button
                onClick={() => hasCustomMeals ? setCustomOpen(true) : requestUpgrade('elite')}
                className={hasCustomMeals ? 'btn-lime !px-3 !py-2 text-xs' : 'btn-outline-lime !px-3 !py-2 text-xs'}
              >
                <Plus className="h-4 w-4" /> {hasCustomMeals ? 'Add custom meal' : 'Unlock custom meals'}
              </button>
            </div>
          )}
        </div>

        {plan ? (
          <div className="space-y-7">
            <MealSection title="Breakfast">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <MealCard
                  meal={plan.breakfast}
                  label="Breakfast"
                  profile={user}
                  onReplace={(meal) => replaceMeal('breakfast', 0, meal)}
                  onToggle={() => toggleMealComplete('breakfast', 0)}
                />
              </div>
            </MealSection>
            <MealSection title="Lunch">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <MealCard
                  meal={plan.lunch}
                  label="Lunch"
                  profile={user}
                  onReplace={(meal) => replaceMeal('lunch', 0, meal)}
                  onToggle={() => toggleMealComplete('lunch', 0)}
                />
              </div>
            </MealSection>
            <MealSection title="Dinner">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <MealCard
                  meal={plan.dinner}
                  label="Dinner"
                  profile={user}
                  onReplace={(meal) => replaceMeal('dinner', 0, meal)}
                  onToggle={() => toggleMealComplete('dinner', 0)}
                />
              </div>
            </MealSection>
            <MealSection title="Snacks">
              {plan.snacks.length ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {plan.snacks.map((snack, index) => (
                    <MealCard
                      key={`${snack.id}-${index}`}
                      meal={snack}
                      label="Snack"
                      profile={user}
                      onReplace={(meal) => replaceMeal('snack', index, meal)}
                      onToggle={() => toggleMealComplete('snack', index)}
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-white/[.03] p-4 text-center text-xs text-gray-500">No snacks in this plan. Add one with “Add custom meal”.</p>
              )}
            </MealSection>
          </div>
        ) : (
          <EmptyState
            icon={<Utensils className="h-7 w-7" />}
            title="No meal plan yet"
            description="Generate a personalized plan with breakfast, lunch, dinner and snacks tailored to your preferences."
            action={(
              <button onClick={generateMealPlan} className="btn-lime">
                <Sparkles className="h-4 w-4" /> Generate Meal Plan
              </button>
            )}
          />
        )}
      </section>
      ) : (
        <UpgradeGate feature="nutritionPlanner" description="The AI meal planner builds balanced breakfast, lunch, dinner and snack ideas around your goals and dietary preferences. Free includes calorie and water tracking." />
      )}

      {/* Food search + diary */}
      {hasDiary ? (
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card-surface p-4 sm:p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold sm:text-lg">
            <Search className="h-5 w-5 text-lime-400" /> Food search
          </h2>
          <p className="mt-1 text-xs text-gray-400">Search {allFoods.length} foods and log a serving straight to your diary.</p>
          <div className="relative mt-4">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              aria-label="Search foods"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Try “chicken”, “banana” or “salmon”…"
              className="input-dark pl-10"
            />
          </div>
          <div className="mt-3 max-h-[320px] space-y-1.5 overflow-y-auto pr-1">
            {!search.trim() ? (
              <p className="py-10 text-center text-xs text-gray-500">Start typing to discover foods from the library.</p>
            ) : results.length ? (
              results.map((f) => (
                <button
                  key={f.id}
                  onClick={() => { setSelectedFood(f); setServings(1); }}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left transition',
                    selectedFood?.id === f.id ? 'bg-lime-400/10 ring-1 ring-lime-400/40' : 'bg-white/[.03] hover:bg-white/[.06]',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{f.name}</span>
                    <span className="block truncate text-[11px] text-gray-500">{f.serving} · {f.category}</span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-lime-400">{f.calories} kcal</span>
                </button>
              ))
            ) : (
              <EmptyState title="No foods found" description="Try another search term." />
            )}
          </div>
        </div>

        <div className="card-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base font-bold sm:text-lg">
              <Utensils className="h-5 w-5 text-lime-400" /> Food diary
            </h2>
            <span className="chip">{todayEntries.length} today</span>
          </div>
          <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto pr-1">
            {todayEntries.length ? (
              todayEntries.slice().reverse().map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/[.03] px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{entry.name}</p>
                    <p className="truncate text-[11px] text-gray-500">{entry.mealType} · ×{entry.servings} · {entry.protein}g protein</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-semibold">{entry.calories} kcal</span>
                    <button
                      onClick={() => removeFoodEntry(entry.id)}
                      className="rounded-lg p-1.5 text-gray-500 transition hover:bg-error/10 hover:text-error"
                      aria-label={`Remove ${entry.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="Nothing logged today" description="Use Calorie Tracker or Food search to add your first entry." />
            )}
          </div>
        </div>
      </section>
      ) : (
        <UpgradeGate feature="foodDiary" compact description="Log meals, search foods and keep a food diary with Pro. Your free calorie tracker is still available above." />
      )}

      {/* Charts */}
      {hasAnalytics ? (
      <section className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Macronutrient breakdown" subtitle="Share of calories from logged macros (or your daily targets)">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={macroData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  stroke="none"
                >
                  {macroData.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Weekly calorie trend" subtitle="Illustrative activity data for the last 7 days">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyActivity} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="nutritionCalorieFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A3E635" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#A3E635" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="calories"
                  name="Calories"
                  stroke="#A3E635"
                  strokeWidth={2.5}
                  fill="url(#nutritionCalorieFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </section>
      ) : (
        <UpgradeGate feature="advancedAnalytics" compact description="Unlock macro and calorie charts to see how your nutrition trends over time." />
      )}

      {canAccess(state, 'macroCoaching') ? (
        <div className="card-surface p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-bold"><Sparkles className="h-4 w-4 text-lime-400" /> Personalized macro coaching</h3>
          <p className="mt-1 text-xs text-gray-400">Elite guidance tuned to your profile and training load.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[
              { label: 'Calories', value: `${formatNumber(targets.calories)} kcal` },
              { label: 'Protein', value: `${targets.protein} g` },
              { label: 'Carbs', value: `${targets.carbs} g` },
              { label: 'Fat', value: `${targets.fat} g` },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-lime-400/5 p-3 text-center"><p className="text-[10px] uppercase tracking-wide text-gray-500">{item.label}</p><p className="mt-1 font-display text-base font-bold text-lime-400">{item.value}</p></div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-400">Spread protein across 3–4 meals, prioritize carbohydrates around training, and keep fats steady. Adjust by ~5% every two weeks based on your progress chart.</p>
        </div>
      ) : (
        <UpgradeGate feature="macroCoaching" compact description="Elite users get personalized macro coaching derived from their body metrics, goal and training schedule." />
      )}

      <div className="flex items-start gap-3 rounded-2xl border border-sky-400/15 bg-sky-400/5 p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
        <p className="text-xs leading-relaxed text-gray-400">{nutritionDisclaimer}</p>
      </div>

      {/* Custom meal modal */}
      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="Add a custom meal" size="md">
        <div className="space-y-4">
          <FormInput
            id="custom-meal-name"
            label="Meal name"
            placeholder="e.g. Homemade protein pancakes"
            value={custom.name}
            onChange={(e) => setCustom({ ...custom, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <FormInput id="custom-meal-calories" label="Calories" type="number" min={0} placeholder="350" value={custom.calories} onChange={(e) => setCustom({ ...custom, calories: e.target.value })} />
            <FormInput id="custom-meal-protein" label="Protein (g)" type="number" min={0} placeholder="25" value={custom.protein} onChange={(e) => setCustom({ ...custom, protein: e.target.value })} />
            <FormInput id="custom-meal-carbs" label="Carbs (g)" type="number" min={0} placeholder="40" value={custom.carbs} onChange={(e) => setCustom({ ...custom, carbs: e.target.value })} />
            <FormInput id="custom-meal-fat" label="Fat (g)" type="number" min={0} placeholder="12" value={custom.fat} onChange={(e) => setCustom({ ...custom, fat: e.target.value })} />
            <FormSelect
              id="custom-meal-slot"
              label="Category"
              value={custom.slot}
              onChange={(e) => setCustom({ ...custom, slot: e.target.value as MealSlot })}
              options={SLOT_OPTIONS}
            />
          </div>
          <button onClick={submitCustom} className="btn-lime w-full">
            <Plus className="h-4 w-4" /> Add to plan
          </button>
        </div>
      </Modal>

      {/* Log food modal */}
      <Modal
        open={Boolean(selectedFood)}
        onClose={() => { setSelectedFood(null); setSearch(''); }}
        title="Log food to your diary"
        size="sm"
      >
        {selectedFood && (
          <div>
            <p className="font-display text-lg font-bold">{selectedFood.name}</p>
            <p className="mt-1 text-xs text-gray-400">{selectedFood.serving} · {selectedFood.calories} kcal per serving</p>
            <div className="mt-4">
              <FormSelect
                id="log-servings"
                label="Servings"
                value={String(servings)}
                onChange={(e) => setServings(Number(e.target.value))}
                options={SERVING_OPTIONS}
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Protein', value: Math.round(selectedFood.protein * servings) },
                { label: 'Carbs', value: Math.round(selectedFood.carbs * servings) },
                { label: 'Fat', value: Math.round(selectedFood.fat * servings) },
              ].map((m) => (
                <div key={m.label} className="rounded-xl bg-base-300/50 px-2 py-2.5">
                  <p className="text-[10px] uppercase tracking-wide text-gray-500">{m.label}</p>
                  <p className="mt-0.5 text-sm font-bold">{m.value}g</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-xl border border-lime-400/20 bg-lime-400/5 px-4 py-3 text-sm">
              <span className="text-gray-400">Total: </span>
              <span className="font-bold text-lime-400">{Math.round(selectedFood.calories * servings)} kcal</span>
            </div>
            <button onClick={logSelected} className="btn-lime mt-5 w-full">
              <Plus className="h-4 w-4" /> Add to diary
            </button>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={regenerateOpen}
        onClose={() => setRegenerateOpen(false)}
        onConfirm={generateMealPlan}
        title="Regenerate meal plan?"
        message="Your current breakfast, lunch, dinner and snacks will be replaced with a fresh plan built from your preferences."
        confirmLabel="Regenerate"
        danger={false}
      />
    </div>
  );
}
