import { NavLink } from 'react-router-dom';
import {
  Activity, CalendarDays, ChartNoAxesCombined, ChevronLeft, Dumbbell, History,
  MessageCircle, Salad, Settings, LayoutDashboard, type LucideIcon,
} from 'lucide-react';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';

export const navItems: Array<{ label: string; path: string; icon: LucideIcon }> = [
  { label: 'Dashboard', path: '/app', icon: LayoutDashboard },
  { label: 'My Workout Plan', path: '/app/plan', icon: Dumbbell },
  { label: 'Exercise Library', path: '/app/exercises', icon: Activity },
  { label: 'Nutrition', path: '/app/nutrition', icon: Salad },
  { label: 'Progress', path: '/app/progress', icon: ChartNoAxesCombined },
  { label: 'AI Coach', path: '/app/coach', icon: MessageCircle },
  { label: 'Workout Calendar', path: '/app/calendar', icon: CalendarDays },
  { label: 'Activity History', path: '/app/history', icon: History },
  { label: 'Settings', path: '/app/settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobile?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ collapsed, onToggle, mobile = false, onNavigate }: SidebarProps) {
  return (
    <aside className={cn('flex h-full flex-col border-r border-white/5 bg-base-100', mobile ? 'w-full' : collapsed ? 'w-[76px]' : 'w-[250px]', 'transition-all duration-300')}>
      <div className={cn('flex h-16 items-center border-b border-white/5 px-4', collapsed && !mobile && 'justify-center px-0')}>
        <Logo to="/app" compact={collapsed && !mobile} />
        {!mobile && (
          <button
            onClick={onToggle}
            className="ml-auto rounded-lg p-1.5 text-gray-500 transition hover:bg-white/5 hover:text-lime-400"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {!mobile && collapsed && <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-600">Menu</p>}
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/app'}
            onClick={onNavigate}
            title={collapsed && !mobile ? label : undefined}
            className={({ isActive }) => cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              collapsed && !mobile && 'justify-center px-0',
              isActive
                ? 'bg-lime-400/10 text-lime-400 shadow-[inset_3px_0_0_#A3E635]'
                : 'text-gray-400 hover:bg-white/5 hover:text-white',
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {(!collapsed || mobile) && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {(!collapsed || mobile) && (
        <div className="m-3 rounded-xl border border-lime-400/20 bg-gradient-to-br from-lime-400/10 to-transparent p-4">
          <p className="text-xs font-semibold text-lime-300">Pro Tip</p>
          <p className="mt-1 text-[11px] leading-relaxed text-gray-400">
            Consistency beats intensity. Complete at least 3 sessions this week to keep your streak alive.
          </p>
        </div>
      )}
    </aside>
  );
}
