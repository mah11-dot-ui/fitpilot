import { useMemo, useState } from 'react';
import { Plus, Search, Utensils, X } from 'lucide-react';
import type { NutritionTargets } from '@/types';
import { useApp } from '@/store/AppContext';
import { quickFoods } from '@/data/meals';
import { Modal } from '@/components/common/Modal';
import { ProgressRing } from '@/components/common/ProgressRing';
import { FormInput, FormSelect } from '@/components/common/FormInput';
import { EmptyState } from '@/components/common/EmptyState';
import { cn, todayKey } from '@/lib/utils';

interface CalorieTrackerProps { targets: NutritionTargets; compact?: boolean }

export function CalorieTracker({ targets, compact = false }: CalorieTrackerProps) {
  const { state, addFoodEntry, removeFoodEntry } = useApp();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [servings, setServings] = useState(1);
  const [custom, setCustom] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [mode, setMode] = useState<'search' | 'custom'>('search');

  const todayEntries = useMemo(() => state.foodDiary.filter((e) => e.date === todayKey()), [state.foodDiary]);
  const totals = useMemo(() => todayEntries.reduce((acc, e) => ({
    calories: acc.calories + e.calories, protein: acc.protein + e.protein,
    carbs: acc.carbs + e.carbs, fat: acc.fat + e.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [todayEntries]);

  const results = quickFoods.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));
  const selected = quickFoods.find((f) => f.name === selectedId);

  const addQuick = () => {
    if (!selected) return;
    addFoodEntry({
      foodId: selected.name, name: selected.name, date: todayKey(), servings,
      calories: Math.round(selected.calories * servings), protein: Math.round(selected.protein * servings),
      carbs: Math.round(selected.carbs * servings), fat: Math.round(selected.fat * servings),
      mealType: selected.category,
    });
    setOpen(false); setSelectedId(null); setServings(1); setSearch('');
  };

  const addCustomFood = () => {
    if (!custom.name.trim() || !custom.calories) return;
    addFoodEntry({
      foodId: 'custom', name: custom.name.trim(), date: todayKey(), servings: 1,
      calories: Number(custom.calories) || 0, protein: Number(custom.protein) || 0,
      carbs: Number(custom.carbs) || 0, fat: Number(custom.fat) || 0, mealType: 'Custom',
    });
    setCustom({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    setOpen(false);
  };

  const remaining = targets.calories - totals.calories;
  const macros = [
    { label: 'Protein', value: totals.protein, target: targets.protein, unit: 'g', color: 'bg-lime-400' },
    { label: 'Carbs', value: totals.carbs, target: targets.carbs, unit: 'g', color: 'bg-sky-400' },
    { label: 'Fat', value: totals.fat, target: targets.fat, unit: 'g', color: 'bg-orange-400' },
  ];

  return (
    <>
      <div className="card-surface p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold sm:text-lg">Calorie Tracker</h3>
            <p className="text-xs text-gray-400">Today's energy balance</p>
          </div>
          <button onClick={() => setOpen(true)} className="btn-lime !px-3 !py-2 text-xs"><Plus className="h-4 w-4" /> Add Food</button>
        </div>

        <div className={cn('mt-4 flex flex-col items-center gap-5', !compact && 'sm:flex-row sm:gap-8')}>
          <ProgressRing value={(totals.calories / targets.calories) * 100} size={compact ? 130 : 150} stroke={11} label={totals.calories.toLocaleString()} sublabel={`of ${targets.calories.toLocaleString()} kcal`} />
          <div className="w-full flex-1 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-base-300/50 px-3 py-2.5 text-sm">
              <span className="text-gray-400">Remaining</span>
              <span className={cn('font-bold', remaining < 0 ? 'text-orange-400' : 'text-lime-400')}>{remaining.toLocaleString()} kcal</span>
            </div>
            {macros.map((m) => (
              <div key={m.label}>
                <div className="mb-1 flex justify-between text-xs"><span className="text-gray-400">{m.label}</span><span className="font-medium">{Math.round(m.value)} / {m.target}{m.unit}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className={cn('h-full rounded-full transition-all duration-500', m.color)} style={{ width: `${Math.min((m.value / m.target) * 100, 100)}%` }} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 border-t border-white/5 pt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Today's entries</p>
          {todayEntries.length ? (
            <div className="space-y-1.5">
              {todayEntries.slice(-4).reverse().map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.03] px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2"><Utensils className="h-3.5 w-3.5 shrink-0 text-lime-400" /><span className="truncate text-sm">{e.name}</span><span className="shrink-0 text-xs text-gray-500">×{e.servings}</span></div>
                  <div className="flex shrink-0 items-center gap-2"><span className="text-sm font-medium">{e.calories} kcal</span><button onClick={() => removeFoodEntry(e.id)} className="text-gray-500 hover:text-error" aria-label={`Remove ${e.name}`}><X className="h-4 w-4" /></button></div>
                </div>
              ))}
            </div>
          ) : <p className="py-3 text-center text-xs text-gray-500">No food logged yet today. Add your first meal!</p>}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add food to your diary" size="md">
        <div className="mb-4 flex gap-2 rounded-xl bg-base-300/50 p-1">
          {(['search', 'custom'] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={cn('flex-1 rounded-lg py-2 text-sm font-medium capitalize transition', mode === m ? 'bg-lime-400 text-base-100' : 'text-gray-400 hover:text-white')}>{m === 'search' ? 'Quick add' : 'Custom food'}</button>
          ))}
        </div>

        {mode === 'search' ? (
          <>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search foods..." className="input-dark pl-10" />
            </div>
            <div className="mt-3 max-h-52 space-y-1 overflow-y-auto">
              {results.length ? results.map((f) => (
                <button key={f.name} onClick={() => setSelectedId(f.name)} className={cn('flex w-full items-center justify-between rounded-lg p-3 text-left transition', selectedId === f.name ? 'bg-lime-400/10 ring-1 ring-lime-400/40' : 'hover:bg-white/5')}>
                  <div><p className="text-sm font-medium">{f.name}</p><p className="text-xs text-gray-500">{f.serving}</p></div>
                  <span className="text-sm font-semibold text-lime-400">{f.calories} kcal</span>
                </button>
              )) : <EmptyState title="No foods found" description="Try a different search or add a custom food." />}
            </div>
            {selected && (
              <div className="mt-4 rounded-xl border border-lime-400/20 bg-lime-400/5 p-4">
                <p className="text-sm font-semibold">{selected.name} <span className="font-normal text-gray-400">· {selected.calories} kcal per {selected.serving}</span></p>
                <div className="mt-3 flex items-end gap-3">
                  <div className="w-28"><FormSelect label="Servings" value={String(servings)} onChange={(e) => setServings(Number(e.target.value))} options={[1, 2, 3, 4, 0.5, 0.75, 1.5].map((v) => ({ value: String(v), label: `${v}x` }))} /></div>
                  <div className="flex-1 rounded-xl bg-base-300/50 px-4 py-3 text-sm"><span className="text-gray-400">Total: </span><span className="font-bold text-lime-400">{Math.round(selected.calories * servings)} kcal</span></div>
                </div>
                <button onClick={addQuick} className="btn-lime mt-4 w-full"><Plus className="h-4 w-4" /> Add to diary</button>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            <FormInput label="Food name" placeholder="e.g. Homemade protein smoothie" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Calories" type="number" placeholder="250" value={custom.calories} onChange={(e) => setCustom({ ...custom, calories: e.target.value })} />
              <FormInput label="Protein (g)" type="number" placeholder="20" value={custom.protein} onChange={(e) => setCustom({ ...custom, protein: e.target.value })} />
              <FormInput label="Carbs (g)" type="number" placeholder="30" value={custom.carbs} onChange={(e) => setCustom({ ...custom, carbs: e.target.value })} />
              <FormInput label="Fat (g)" type="number" placeholder="8" value={custom.fat} onChange={(e) => setCustom({ ...custom, fat: e.target.value })} />
            </div>
            <button onClick={addCustomFood} disabled={!custom.name.trim() || !custom.calories} className="btn-lime w-full">Add custom food</button>
          </div>
        )}
      </Modal>
    </>
  );
}
