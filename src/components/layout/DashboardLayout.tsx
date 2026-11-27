import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileNavigation } from './MobileNavigation';
import { useApp } from '@/store/AppContext';
import { todayKey } from '@/lib/utils';

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const { state, setSteps } = useApp();

  useEffect(() => { setDrawerOpen(false); window.scrollTo(0, 0); }, [location.pathname]);

  // Seed a realistic step count for today when absent.
  useEffect(() => {
    if (!state.user || state.steps[todayKey()] !== undefined) return;
    setSteps(todayKey(), 7200 + Math.floor(Math.random() * 2600));
  }, [state.user, state.steps, setSteps]);

  return (
    <div className="min-h-screen bg-base-100">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] animate-[fade-in_.2s_ease-out] shadow-2xl">
            <Sidebar collapsed={false} onToggle={() => setDrawerOpen(false)} mobile onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[250px]'}`}>
        <Topbar onMenu={() => setDrawerOpen(true)} />
        <main className="mx-auto w-full max-w-[1500px] px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-8">
          <Outlet />
        </main>
      </div>
      <MobileNavigation />
    </div>
  );
}
