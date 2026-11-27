import { useEffect, useState } from 'react';
import { Cpu } from 'lucide-react';
import { fetchAIModels, type AIModel } from '@/lib/ai';
import { useApp } from '@/store/AppContext';
import { cn } from '@/lib/utils';

export function ModelSelector({ className }: { className?: string }) {
  const { state, setAIModel } = useApp();
  const [models, setModels] = useState<AIModel[]>([]);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchAIModels().then(({ models: list, live: isLive }) => {
      if (active) { setModels(list); setLive(isLive); }
    });
    return () => { active = false; };
  }, []);

  return (
    <div className={cn('flex items-center gap-2', className)} title={live ? 'Models loaded from your Gemini API key' : 'Static model list — add GEMINI_API_KEY to the backend for live models'}>
      <Cpu className="h-3.5 w-3.5 shrink-0 text-lime-400" />
      <select
        value={state.aiModel}
        onChange={(e) => setAIModel(e.target.value)}
        aria-label="AI model"
        className="max-w-[170px] truncate rounded-lg border border-white/10 bg-base-300/60 px-2 py-1.5 text-[11px] font-medium text-gray-200 outline-none transition hover:border-lime-400/40 focus:border-lime-400/60"
      >
        {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        {models.length === 0 && <option value={state.aiModel}>{state.aiModel}</option>}
      </select>
      <span className={cn('hidden text-[10px] sm:inline', live ? 'text-lime-400' : 'text-gray-500')}>{live ? 'Live' : 'Fallback'}</span>
    </div>
  );
}
