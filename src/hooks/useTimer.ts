import { useCallback, useEffect, useRef, useState } from 'react';

interface TimerOptions {
  initialSeconds: number;
  onComplete?: () => void;
}

export function useTimer({ initialSeconds, onComplete }: TimerOptions) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => { setSeconds(initialSeconds); }, [initialSeconds]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onCompleteRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const reset = useCallback((value = initialSeconds) => { setSeconds(value); setRunning(false); }, [initialSeconds]);
  const toggle = useCallback(() => setRunning((v) => !v), []);
  const pause = useCallback(() => setRunning(false), []);
  const start = useCallback(() => setRunning(true), []);

  const formatted = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return { seconds, formatted, running, toggle, start, pause, reset };
}
