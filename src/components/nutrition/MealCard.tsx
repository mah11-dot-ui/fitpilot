import { useState } from 'react';
import { Check, Clock, Flame, RefreshCw } from 'lucide-react';
import type { Meal, UserProfile } from '@/types';
import { replacementMeals } from '@/lib/nutrition';
import { SmartImage } from '@/components/common/SmartImage';
import { Modal } from '@/components/common/Modal';
import { cn } from '@/lib/utils';

interface MealCardProps {
  meal: Meal;
  label: string;
  profile: UserProfile | null;
  onReplace: (meal: Meal) => void;
  onToggle: () => void;
}

export function MealCard({ meal, label, profile, onReplace, onToggle }: MealCardProps) {
  const [open, setOpen] = useState(false);
  const alternatives = profile ? replacementMeals(meal.id, meal.category, profile.dietaryPreference, profile.foodAllergies) : [];

  return (
    <>
      <div className={cn('card-surface group overflow-hidden', meal.completed && 'ring-1 ring-lime-400/40')}>
        <div className="relative">
          <SmartImage src={meal.image} alt={meal.name} className="h-36 w-full sm:h-40" overlay />
          <span className="absolute left-3 top-3 rounded-lg bg-black/50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-lime-300 backdrop-blur">{label}</span>
          {meal.completed && <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-lime-400 text-base-100"><Check className="h-4 w-4" /></span>}
        </div>
        <div className="p-4">
          <h3 className="font-display text-sm font-bold sm:text-base">{meal.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500">{meal.ingredients.join(' · ')}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="chip !px-2 !py-1 !text-[10px]"><Flame className="h-3 w-3 text-orange-400" />{meal.calories} kcal</span>
            <span className="chip !px-2 !py-1 !text-[10px]">{meal.protein}g protein</span>
            <span className="chip !px-2 !py-1 !text-[10px]"><Clock className="h-3 w-3" />{meal.prepMinutes}m</span>
          </div>
          <div className="mt-3 flex gap-2 border-t border-white/5 pt-3">
            <button onClick={onToggle} className={cn('flex-1 rounded-lg py-2 text-xs font-semibold transition', meal.completed ? 'bg-lime-400/15 text-lime-400' : 'bg-white/5 text-gray-300 hover:bg-lime-400/10 hover:text-lime-400')}>
              {meal.completed ? 'Completed ✓' : 'Mark complete'}
            </button>
            <button onClick={() => setOpen(true)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-lime-400/40 hover:text-lime-400" aria-label={`Replace ${meal.name}`}><RefreshCw className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`Replace ${label.toLowerCase()}`} size="lg">
        <p className="mb-4 text-sm text-gray-400">Choose an alternative that fits your preferences.</p>
        {alternatives.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {alternatives.slice(0, 8).map((alt) => (
              <button key={alt.id} onClick={() => { onReplace({ ...alt }); setOpen(false); }} className="card-surface flex gap-3 p-2 text-left transition hover:border-lime-400/40">
                <SmartImage src={alt.image} alt={alt.name} className="h-20 w-20 shrink-0 rounded-lg" />
                <div className="min-w-0 py-1"><p className="text-sm font-semibold leading-tight">{alt.name}</p><p className="mt-1 text-xs text-lime-400">{alt.calories} kcal · {alt.protein}g protein</p><p className="mt-1 text-[11px] text-gray-500">{alt.prepMinutes} min prep</p></div>
              </button>
            ))}
          </div>
        ) : <p className="py-8 text-center text-sm text-gray-500">No alternatives match your current preferences. Try adjusting your dietary settings.</p>}
      </Modal>
    </>
  );
}
