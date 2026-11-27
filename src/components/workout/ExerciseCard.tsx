import { Clock, Dumbbell, Signal } from 'lucide-react';
import type { Exercise } from '@/types';
import { SmartImage } from '@/components/common/SmartImage';
import { cn } from '@/lib/utils';

interface ExerciseCardProps {
  exercise: Exercise;
  onClick?: () => void;
  actions?: React.ReactNode;
  compact?: boolean;
}

export function ExerciseCard({ exercise, onClick, actions, compact = false }: ExerciseCardProps) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper onClick={onClick} className={cn('card-surface card-hover group w-full overflow-hidden text-left', onClick && 'cursor-pointer')}>
      <SmartImage src={exercise.image} alt={exercise.name} className={cn('w-full', compact ? 'h-32' : 'h-40 sm:h-44')} overlay />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-sm font-bold leading-tight sm:text-base">{exercise.name}</h3>
          <span className={cn('chip shrink-0 !px-2 !py-0.5 !text-[10px]',
            exercise.difficulty === 'Beginner' ? 'text-emerald-300' : exercise.difficulty === 'Advanced' ? 'text-orange-300' : 'text-sky-300')}>
            <Signal className="h-3 w-3" />{exercise.difficulty}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-lime-400">{exercise.muscleGroup}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="chip !px-2 !py-1 !text-[10px]"><Dumbbell className="h-3 w-3" />{exercise.equipment}</span>
          <span className="chip !px-2 !py-1 !text-[10px]"><Clock className="h-3 w-3" />{exercise.restSeconds}s rest</span>
        </div>
        {actions && <div className="mt-3 border-t border-white/5 pt-3">{actions}</div>}
      </div>
    </Wrapper>
  );
}
