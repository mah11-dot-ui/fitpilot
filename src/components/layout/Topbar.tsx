import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell, ChevronDown, Crown, LogOut, Menu, Moon, Search, Settings, Sun, UserCircle, X, Dumbbell, UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { exercises } from '@/data/exercises';
import { meals } from '@/data/meals';
import { achievements } from '@/data/achievements';
import { planById } from '@/data/plans';
import { initials, prettyDate, todayKey } from '@/lib/utils';
import { Modal } from '@/components/common/Modal';
import { SmartImage } from '@/components/common/SmartImage';

interface TopbarProps { onMenu: () => void }

export function Topbar({ onMenu }: TopbarProps) {
  const { state, user, setTheme, logout } = useApp();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const q = query.trim().toLowerCase();
  const exerciseResults = q ? exercises.filter((e) => e.name.toLowerCase().includes(q) || e.muscleGroup.toLowerCase().includes(q)).slice(0, 4) : [];
  const mealResults = q ? meals.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 4) : [];
  const unlocked = achievements.filter((a) => state.achievements.includes(a.id));
  const activePlan = state.subscription && state.subscription.status !== 'canceled' ? state.subscription.plan : 'free';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/5 bg-base-100/85 px-4 backdrop-blur-xl sm:px-6">
        <button onClick={onMenu} className="rounded-lg p-2 text-gray-300 transition hover:bg-white/5 hover:text-lime-400 lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden text-sm text-gray-400 sm:block">
          <span className="text-gray-500">Today:</span>{' '}
          <span className="font-medium text-gray-200">{prettyDate(todayKey(), { weekday: 'long', month: 'long', day: 'numeric' })}</span>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => { setSearchOpen(true); setQuery(''); }}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-sm text-gray-400 transition hover:border-lime-400/30 hover:text-white"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
            <span className="hidden xl:inline">Search exercises, meals...</span>
            <kbd className="hidden rounded border border-white/10 px-1.5 text-[10px] text-gray-500 xl:inline">⌘K</kbd>
          </button>

          <button
            onClick={() => setTheme(state.theme === 'dark' ? 'light' : 'dark')}
            className="rounded-xl p-2.5 text-gray-400 transition hover:bg-white/5 hover:text-lime-400"
            aria-label="Toggle theme"
          >
            {state.theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <div className="relative">
            <button
              onClick={() => { setNotifOpen((v) => !v); setMenuOpen(false); }}
              className="relative rounded-xl p-2.5 text-gray-400 transition hover:bg-white/5 hover:text-lime-400"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {state.achievements.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-lime-400 ring-2 ring-base-100" />}
            </button>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 z-50 mt-2 w-80 animate-scale-in rounded-xl border border-white/10 bg-base-200 p-2 shadow-2xl">
                  <div className="border-b border-white/5 px-3 py-2">
                    <p className="text-sm font-semibold">Notifications</p>
                    <p className="text-xs text-gray-500">{unlocked.length} achievements unlocked</p>
                  </div>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {unlocked.length ? unlocked.slice(0, 5).map((a) => (
                      <div key={a.id} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-white/5">
                        <span className="text-xl">{a.icon}</span>
                        <div>
                          <p className="text-sm font-medium">{a.name}</p>
                          <p className="text-xs text-gray-500">{a.description}</p>
                        </div>
                      </div>
                    )) : <p className="px-3 py-6 text-center text-sm text-gray-500">No notifications yet</p>}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => { setMenuOpen((v) => !v); setNotifOpen(false); }}
              className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[.03] p-1 pr-2 transition hover:border-lime-400/30"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-400 text-xs font-bold text-base-100">
                {initials(user?.fullName || 'FP')}
              </span>
              <span className="hidden max-w-[120px] truncate text-sm font-medium sm:block">{user?.fullName?.split(' ')[0] || 'Guest'}</span>
              <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 z-50 mt-2 w-56 animate-scale-in rounded-xl border border-white/10 bg-base-200 p-2 shadow-2xl">
                  <div className="border-b border-white/5 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold">{user?.fullName || 'Guest'}</p>
                    <p className="truncate text-xs text-gray-500">{user?.email}</p>
                    <span className="chip mt-2 !border-lime-400/30 !py-0.5 !text-[10px] !text-lime-400">{planById(activePlan).name} plan</span>
                  </div>
                  <button onClick={() => { setMenuOpen(false); navigate('/app/settings'); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white">
                    <UserCircle className="h-4 w-4" /> My Profile
                  </button>
                  <button onClick={() => { setMenuOpen(false); navigate('/app/settings#subscription'); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white">
                    <Crown className="h-4 w-4" /> Subscription
                  </button>
                  <button onClick={() => { setMenuOpen(false); navigate('/app/settings'); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white">
                    <Settings className="h-4 w-4" /> Settings
                  </button>
                  <button onClick={() => { logout(); navigate('/'); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-error hover:bg-error/10">
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <Modal open={searchOpen} onClose={() => setSearchOpen(false)} size="lg">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <Search className="h-5 w-5 text-lime-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises or healthy meals..."
            className="w-full bg-transparent text-base outline-none placeholder:text-gray-500"
          />
          <button onClick={() => setSearchOpen(false)} className="text-gray-500 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4 max-h-[60vh] overflow-y-auto space-y-5">
          {!q && <p className="py-8 text-center text-sm text-gray-500">Start typing to search the exercise library and meal database.</p>}
          {q && exerciseResults.length === 0 && mealResults.length === 0 && <p className="py-8 text-center text-sm text-gray-500">No results found for “{query}”.</p>}
          {exerciseResults.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500"><Dumbbell className="h-3.5 w-3.5" /> Exercises</p>
              <div className="space-y-1">
                {exerciseResults.map((ex) => (
                  <Link key={ex.id} to={`/app/exercises?q=${encodeURIComponent(ex.name)}`} onClick={() => setSearchOpen(false)} className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/5">
                    <SmartImage src={ex.image} alt={ex.name} className="h-10 w-10 shrink-0 rounded-lg" />
                    <div><p className="text-sm font-medium">{ex.name}</p><p className="text-xs text-gray-500">{ex.muscleGroup} · {ex.equipment}</p></div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {mealResults.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500"><UtensilsCrossed className="h-3.5 w-3.5" /> Meals</p>
              <div className="space-y-1">
                {mealResults.map((meal) => (
                  <Link key={meal.id} to="/app/nutrition" onClick={() => setSearchOpen(false)} className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/5">
                    <SmartImage src={meal.image} alt={meal.name} className="h-10 w-10 shrink-0 rounded-lg" />
                    <div><p className="text-sm font-medium">{meal.name}</p><p className="text-xs text-gray-500">{meal.calories} kcal · {meal.category}</p></div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
