import { Pause, Play, RotateCcw } from 'lucide-react';
import { ProgressRing } from '@/components/common/ProgressRing';
import { useTimer } from '@/hooks/useTimer';

interface WorkoutTimerProps {
  seconds: number;
  totalSeconds?: number;
  onComplete?: () => void;
  label?: string;
}

export function WorkoutTimer({ seconds, totalSeconds, onComplete, label = 'Rest timer' }: WorkoutTimerProps) {
  const total = totalSeconds || seconds || 1;
  const { seconds: remaining, formatted, running, toggle, reset } = useTimer({ initialSeconds: seconds, onComplete });

  return (
    <div className="flex flex-col items-center gap-4">
      <ProgressRing
        value={((total - remaining) / total) * 100}
        size={170}
        stroke={12}
        color="#A3E635"
        sublabel={label}
      >
        <span className="font-display text-3xl font-bold tabular-nums">{formatted}</span>
        <span className="mt-0.5 text-[11px] text-gray-400">{running ? 'Resting...' : 'Ready'}</span>
      </ProgressRing>
      <div className="flex gap-2">
        <button onClick={toggle} className="btn-lime !px-6 !py-2 text-sm">
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? 'Pause' : 'Start rest'}
        </button>
        <button onClick={() => reset()} className="btn-outline-lime !px-4 !py-2 text-sm" aria-label="Reset timer">
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
