import { useState } from 'react';
import { Droplets, Minus, Plus } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { FormInput } from '@/components/common/FormInput';
import { Modal } from '@/components/common/Modal';
import { clamp, todayKey } from '@/lib/utils';

export function WaterTracker({ goal }: { goal: number }) {
  const { state, addWater, removeLastWater } = useApp();
  const [customOpen, setCustomOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const today = state.waterEntries.filter((w) => w.date === todayKey());
  const consumed = today.reduce((sum, w) => sum + w.amount, 0);
  const pct = clamp(Math.round((consumed / goal) * 100), 0, 100);

  return (
    <>
      <div className="card-surface p-4 sm:p-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-base font-bold sm:text-lg">Water Tracker</h3>
            <p className="text-xs text-gray-400">Stay hydrated today</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400"><Droplets className="h-5 w-5" /></div>
        </div>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-sky-400/30 bg-base-300/60">
            <div className="absolute inset-x-0 bottom-0 transition-all duration-700 ease-out" style={{ height: `${pct}%` }}>
              <div className="absolute -top-2 left-0 h-4 w-full animate-wave rounded-[50%] bg-sky-400/60" />
              <div className="h-full w-full bg-gradient-to-t from-sky-500/70 to-sky-400/40" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-display text-lg font-bold drop-shadow">{pct}%</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-bold">{(consumed / 1000).toFixed(2)}<span className="ml-1 text-sm font-medium text-gray-400">L</span></p>
            <p className="text-xs text-gray-400">of {(goal / 1000).toFixed(1)}L daily goal</p>
            <p className="mt-2 text-xs text-gray-500">{today.length} entries logged</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button onClick={() => addWater(250)} className="btn-outline-lime !px-2.5 !py-1.5 !text-[11px]"><Plus className="h-3 w-3" />250 ml</button>
              <button onClick={() => addWater(500)} className="btn-outline-lime !px-2.5 !py-1.5 !text-[11px]"><Plus className="h-3 w-3" />500 ml</button>
              <button onClick={() => setCustomOpen(true)} className="btn-outline-lime !px-2.5 !py-1.5 !text-[11px]">Custom</button>
              <button onClick={removeLastWater} disabled={!today.length} className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-gray-400 transition hover:border-error/40 hover:text-error disabled:opacity-40" aria-label="Remove last entry"><Minus className="h-3 w-3" /></button>
            </div>
          </div>
        </div>
      </div>

      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="Add custom water amount" size="sm">
        <FormInput label="Amount (ml)" type="number" placeholder="e.g. 350" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <div className="mt-3 flex gap-2">
          {[150, 350, 750].map((a) => <button key={a} onClick={() => setAmount(String(a))} className="chip hover:border-lime-400/40">{a} ml</button>)}
        </div>
        <button
          onClick={() => { const n = Number(amount); if (n > 0) { addWater(n); setAmount(''); setCustomOpen(false); } }}
          disabled={!Number(amount) || Number(amount) <= 0}
          className="btn-lime mt-5 w-full"
        >Add water</button>
      </Modal>
    </>
  );
}
