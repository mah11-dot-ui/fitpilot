import { useMemo, useState } from 'react';
import {
  CalendarCheck2, CalendarDays, Check, ChevronLeft, ChevronRight, CircleSlash,
  Clock, Plus, Sparkles, Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '@/store/AppContext';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { FormInput, FormSelect } from '@/components/common/FormInput';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { prettyDate, todayKey } from '@/lib/utils';
import { canAccess } from '@/lib/access';
import { UpgradeGate } from '@/components/subscription/UpgradeGate';
import type { ScheduledWorkout } from '@/types';

function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const { state, scheduleWorkout, updateScheduledWorkout, removeScheduledWorkout } = useApp();
  const hasCalendar = canAccess(state, 'calendar');

  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'workout' | 'rest'>('workout');
  const [focus, setFocus] = useState('');
  const [editDateId, setEditDateId] = useState<string | null>(null);
  const [editDateValue, setEditDateValue] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const todayStr = todayKey();
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const cells = useMemo(
    () => Array.from({ length: cellCount }, (_, i) => new Date(year, month, i - firstWeekday + 1)),
    [cellCount, year, month, firstWeekday],
  );

  const entriesByDate = useMemo(() => {
    const map: Record<string, ScheduledWorkout[]> = {};
    state.scheduledWorkouts.forEach((item) => {
      (map[item.date] ??= []).push(item);
    });
    Object.values(map).forEach((list) => list.sort((a, b) => a.title.localeCompare(b.title)));
    return map;
  }, [state.scheduledWorkouts]);

  const selectedEntries = selectedDate ? entriesByDate[selectedDate] ?? [] : [];
  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const monthEntryCount = cells.reduce((sum, d) => {
    const key = todayKey(d);
    return sum + (d.getMonth() === month ? entriesByDate[key]?.length ?? 0 : 0);
  }, 0);

  const openDay = (dateKey: string) => {
    setSelectedDate(dateKey);
    setTitle('');
    setType('workout');
    setFocus('');
    setEditDateId(null);
  };

  const addEntry = () => {
    if (!selectedDate) return;
    scheduleWorkout({
      date: selectedDate,
      title: title.trim() || (type === 'rest' ? 'Rest Day' : 'Workout Session'),
      type,
      completed: false,
      focus: focus.trim() || undefined,
    });
    setTitle('');
    setFocus('');
  };

  const autoSchedule = () => {
    const plan = state.workoutPlan;
    if (!plan || !plan.days.length) {
      toast.error('Generate a workout plan first to auto-schedule');
      return;
    }
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    let created = 0;
    for (let i = 0; i < 7; i += 1) {
      const date = todayKey(addDays(base, i));
      if (entriesByDate[date]?.length) continue;
      const day = plan.days[i % plan.days.length];
      scheduleWorkout({
        date,
        workoutId: day.id,
        title: day.title,
        type: day.isRest ? 'rest' : 'workout',
        completed: false,
        focus: day.focus,
      });
      created += 1;
    }
    if (created === 0) toast('Your next 7 days are already scheduled');
    else toast.success(`${created} session${created > 1 ? 's' : ''} added to your schedule`);
  };

  const indicatorClass = (entry: ScheduledWorkout) => {
    if (entry.completed) return 'bg-lime-400/20 text-lime-300 border-lime-400/30';
    if (entry.type === 'missed') return 'bg-error/15 text-error border-error/30';
    if (entry.type === 'rest') return 'bg-sky-400/15 text-sky-300 border-sky-400/30';
    return 'bg-violet-400/15 text-violet-300 border-violet-400/30';
  };

  if (!hasCalendar) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <UpgradeGate feature="calendar" description="Schedule sessions, mark rest days and see your training month at a glance with Pro." />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Plan your week"
        title="Workout Calendar"
        subtitle="See every session at a glance and stay consistent with your plan."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={autoSchedule} className="btn-outline-lime !py-2 text-xs sm:text-sm">
              <Sparkles className="h-4 w-4" /> Auto-schedule plan
            </button>
            <button onClick={() => openDay(todayStr)} className="btn-lime !py-2 text-xs sm:text-sm">
              <Plus className="h-4 w-4" /> Schedule workout
            </button>
          </div>
        }
      />

      <div className="card-surface p-3 sm:p-5">
        {/* MONTH NAVIGATION */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="rounded-xl border border-white/10 p-2 text-gray-300 transition hover:bg-white/5 hover:text-white"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="rounded-xl border border-white/10 p-2 text-gray-300 transition hover:bg-white/5 hover:text-white"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <h2 className="ml-1 font-display text-base font-bold sm:text-lg">{monthLabel}</h2>
          </div>
          <button
            onClick={() => {
              const now = new Date();
              setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
            }}
            className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-gray-300 transition hover:bg-white/5 hover:text-white"
          >
            Today
          </button>
        </div>

        {/* LEGEND */}
        <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-white/5 pb-4">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-wide text-gray-500">Legend</span>
          <span className="chip !px-2 !py-1 !text-[10px]"><span className="h-2 w-2 rounded-full bg-lime-400" /> Workout</span>
          <span className="chip !px-2 !py-1 !text-[10px]"><span className="h-2 w-2 rounded-full bg-sky-400" /> Rest</span>
          <span className="chip !px-2 !py-1 !text-[10px]"><span className="h-2 w-2 rounded-full bg-error" /> Missed</span>
          <span className="chip !px-2 !py-1 !text-[10px]"><Check className="h-3 w-3 text-lime-400" /> Completed</span>
          <span className="ml-auto text-[11px] text-gray-500">{monthEntryCount} scheduled this month</span>
        </div>

        {/* CALENDAR GRID */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {WEEKDAYS.map((day) => (
            <div key={day} className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wide text-gray-500 sm:text-xs">
              <span className="sm:hidden">{day.charAt(0)}</span>
              <span className="hidden sm:inline">{day}</span>
            </div>
          ))}
          {cells.map((date) => {
            const key = todayKey(date);
            const inMonth = date.getMonth() === month;
            const isToday = key === todayStr;
            const entries = entriesByDate[key] ?? [];
            return (
              <button
                key={key}
                onClick={() => openDay(key)}
                aria-label={`${prettyDate(key)} — ${entries.length} scheduled item${entries.length === 1 ? '' : 's'}`}
                className={`min-w-0 rounded-lg border p-1 text-left transition sm:min-h-[92px] sm:rounded-xl sm:p-2 ${
                  isToday
                    ? 'border-lime-400/50 bg-lime-400/10'
                    : 'border-white/5 bg-white/[.02] hover:border-lime-400/25 hover:bg-lime-400/5'
                } ${inMonth ? '' : 'opacity-35'}`}
              >
                <span className={`flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-semibold sm:h-6 sm:w-6 sm:text-xs ${isToday ? 'bg-lime-400 text-gray-900' : 'text-gray-300'}`}>
                  {date.getDate()}
                </span>
                <div className="mt-1 space-y-1">
                  {entries.slice(0, 2).map((entry) => (
                    <div
                      key={entry.id}
                      className={`hidden truncate rounded-md border px-1.5 py-1 text-[10px] sm:block ${indicatorClass(entry)}`}
                      title={entry.title}
                    >
                      {entry.completed && <Check className="mr-0.5 inline h-3 w-3" />}
                      {entry.title}
                    </div>
                  ))}
                  <div className="flex justify-center gap-1 pt-0.5 sm:hidden">
                    {entries.slice(0, 3).map((entry) => {
                      const dot = entry.completed
                        ? 'bg-lime-400'
                        : entry.type === 'missed'
                          ? 'bg-error'
                          : entry.type === 'rest'
                            ? 'bg-sky-400'
                            : 'bg-violet-400';
                      return <span key={entry.id} className={`h-1.5 w-1.5 rounded-full ${dot}`} />;
                    })}
                    {entries.length > 3 && <span className="text-[9px] text-gray-500">+{entries.length - 3}</span>}
                  </div>
                  {entries.length > 2 && <p className="hidden text-[10px] text-gray-500 sm:block">+{entries.length - 2} more</p>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* DAY DETAILS / SCHEDULE MODAL */}
      <Modal open={selectedDate !== null} onClose={() => setSelectedDate(null)} title={selectedDate ? prettyDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : ''} size="md">
        <div className="space-y-3">
          {selectedEntries.length ? (
            selectedEntries.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-white/5 bg-white/[.03] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold">{entry.title}</p>
                      <span className={`chip !px-2 !py-0.5 !text-[10px] ${indicatorClass(entry)}`}>
                        {entry.completed ? 'Completed' : entry.type === 'missed' ? 'Missed' : entry.type === 'rest' ? 'Rest' : 'Planned'}
                      </span>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {prettyDate(entry.date)}</span>
                      {entry.focus && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {entry.focus}</span>}
                    </p>
                  </div>
                  <button
                    onClick={() => setPendingDeleteId(entry.id)}
                    className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-error/10 hover:text-error"
                    aria-label={`Delete ${entry.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {editDateId === entry.id ? (
                  <div className="mt-3 flex flex-wrap items-end gap-2">
                    <FormInput label="New date" type="date" value={editDateValue} onChange={(e) => setEditDateValue(e.target.value)} className="max-w-[220px]" />
                    <button
                      onClick={() => {
                        if (!editDateValue) return;
                        updateScheduledWorkout(entry.id, { date: editDateValue });
                        setEditDateId(null);
                        toast.success('Session rescheduled');
                      }}
                      className="btn-lime !py-2 text-xs"
                    >
                      Save date
                    </button>
                    <button onClick={() => setEditDateId(null)} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 hover:bg-white/5">Cancel</button>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => updateScheduledWorkout(entry.id, { completed: !entry.completed, type: entry.type === 'missed' && !entry.completed ? 'workout' : entry.type })}
                      className="btn-outline-lime !px-3 !py-1.5 !text-[11px]"
                    >
                      <Check className="h-3.5 w-3.5" /> {entry.completed ? 'Mark incomplete' : 'Mark complete'}
                    </button>
                    <button
                      onClick={() => { setEditDateId(entry.id); setEditDateValue(entry.date); }}
                      className="rounded-xl border border-white/10 px-3 py-1.5 text-[11px] font-medium text-gray-300 transition hover:bg-white/5"
                    >
                      Change date
                    </button>
                    {entry.type !== 'missed' && (
                      <button
                        onClick={() => { updateScheduledWorkout(entry.id, { type: 'missed', completed: false }); toast('Session marked as missed'); }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-error/30 px-3 py-1.5 text-[11px] font-medium text-error transition hover:bg-error/10"
                      >
                        <CircleSlash className="h-3.5 w-3.5" /> Mark missed
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <EmptyState icon={<CalendarDays className="h-7 w-7" />} title="Nothing scheduled" description="Add a workout or rest day for this date below." />
          )}
        </div>

        <div className="mt-6 border-t border-white/5 pt-5">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Plus className="h-4 w-4 text-lime-400" /> Add an entry</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={type === 'rest' ? 'Rest Day' : 'e.g. Upper Body Strength'} />
            <FormSelect
              label="Type"
              value={type}
              onChange={(e) => setType(e.target.value as 'workout' | 'rest')}
              options={[{ value: 'workout', label: 'Workout' }, { value: 'rest', label: 'Rest day' }]}
            />
            <div className="sm:col-span-2">
              <FormInput label="Focus (optional)" value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="e.g. Chest & Triceps" />
            </div>
          </div>
          <button onClick={addEntry} className="btn-lime mt-4 w-full"><Plus className="h-4 w-4" /> Add to calendar</button>
        </div>
      </Modal>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) removeScheduledWorkout(pendingDeleteId);
        }}
        title="Remove schedule entry?"
        message="This session will be removed from your calendar. This cannot be undone."
        confirmLabel="Remove"
      />

      {state.scheduledWorkouts.length === 0 && (
        <div className="mt-6">
          <EmptyState
            icon={<CalendarCheck2 className="h-7 w-7" />}
            title="Your calendar is empty"
            description="Tap any date to schedule a session, or auto-schedule your existing plan for the next 7 days."
            action={<button onClick={autoSchedule} className="btn-lime"><Sparkles className="h-4 w-4" /> Auto-schedule plan</button>}
          />
        </div>
      )}
    </div>
  );
}
