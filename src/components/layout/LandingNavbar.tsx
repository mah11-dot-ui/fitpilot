import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { useApp } from '@/store/AppContext';

const links = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'Workouts', href: '#workouts' },
  { label: 'Nutrition', href: '#nutrition' },
  { label: 'Pricing', href: '#pricing' },
];

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchor = (href: string) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-white/5 bg-base-100/90 backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-10 hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <button key={link.href} onClick={() => handleAnchor(link.href)} className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-lime-400">
              {link.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <Link to={isAuthenticated ? '/app' : '/login'} className="rounded-xl px-4 py-2 text-sm font-semibold text-gray-200 transition hover:text-lime-400">
            {isAuthenticated ? 'Dashboard' : 'Login'}
          </Link>
          <button onClick={() => navigate(isAuthenticated ? '/app' : '/register')} className="btn-lime !px-5 !py-2 text-sm">
            Get Started
          </button>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="ml-auto rounded-lg p-2 text-gray-200 lg:hidden" aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="animate-fade-in border-t border-white/5 bg-base-100/98 px-4 pb-5 pt-2 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col">
            {links.map((link) => (
              <button key={link.href} onClick={() => handleAnchor(link.href)} className="rounded-lg px-3 py-3 text-left text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-lime-400">{link.label}</button>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link to={isAuthenticated ? '/app' : '/login'} className="btn-outline-lime !py-2.5 text-sm">{isAuthenticated ? 'Dashboard' : 'Login'}</Link>
            <button onClick={() => navigate(isAuthenticated ? '/app' : '/register')} className="btn-lime !py-2.5 text-sm">Get Started</button>
          </div>
        </div>
      )}
    </header>
  );
}
