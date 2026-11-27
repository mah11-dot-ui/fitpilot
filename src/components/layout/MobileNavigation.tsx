import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, Salad, MessageCircle, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { label: 'Home', path: '/app', icon: Home },
  { label: 'Plan', path: '/app/plan', icon: Dumbbell },
  { label: 'Nutrition', path: '/app/nutrition', icon: Salad },
  { label: 'Coach', path: '/app/coach', icon: MessageCircle },
  { label: 'Profile', path: '/app/settings', icon: User },
];

export function MobileNavigation() {
  const navigate = useNavigate();
  const [active, setActive] = useState('/app');
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-base-100/95 backdrop-blur-lg md:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5">
        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/app'}
            onClick={() => setActive(path)}
            className={({ isActive }) => cn(
              'flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
              isActive || active === path ? 'text-lime-400' : 'text-gray-500',
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </div>
      <button className="sr-only" onClick={() => navigate('/app')}>Go to dashboard</button>
    </nav>
  );
}
