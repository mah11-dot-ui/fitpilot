import { Link } from 'react-router-dom';
import { CalendarDays, Clock, Dumbbell, Play, Signal } from 'lucide-react';
import type { WorkoutDay } from '@/types';
import { cn } from '@/lib/utils';

export function WorkoutCard({ day, onSelect }: { day: WorkoutDay; onSelect?: (day: WorkoutDay) => void }) {
  if (day.isRest) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-dashed border-white/10 bg-white/[.02] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400"><CalendarDays className="h-5 w-5" /></div>
          <div><p className="text-sm font-semibold">{day.day}</p><p className="text-xs text-gray-500">Rest & recovery</p></div>
        </div>
        <span className="chip">Rest day</span>
      </div>
    );
  }

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-lime-400">{day.day}</p>
          <h3 className="mt-1 truncate font-display text-base font-bold">{day.title}</h3>
        </div>
        <span className={cn('chip shrink-0', day.difficulty === 'Beginner' ? 'text-emerald-300' : day.difficulty === 'Advanced' ? 'text-orange-300' : 'text-sky-300')}>
          <Signal className="h-3 w-3" /> {day.difficulty}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
        <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {day.duration} min</span>
        <span className="flex items-center gap-1.5"><Dumbbell className="h-3.5 w-3.5" /> {day.exercises.length} exercises</span>
        <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-lime-400" /> {day.focus}</span>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
        <div className="flex -space-x-1.5">
          {day.exercises.slice(0, 4).map((ex) => (
            <span key={ex.id} title={ex.name} className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-base-200 bg-base-300 text-[9px] font-bold text-lime-400">
              {ex.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}
            </span>
          ))}
        </div>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-lime-400">Start <Play className="h-3 w-3 fill-current" /></span>
      </div>
    </>
  );

  if (onSelect) {
    return <button onClick={() => onSelect(day)} className="card-surface card-hover w-full p-4 text-left">{content}</button>;
  }
  return <Link to={`/app/workout/${day.id}`} className="card-surface card-hover block p-4">{content}</Link>;
}
