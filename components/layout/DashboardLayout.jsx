// Protected dashboard layout — handles auth guard, sidebar, dark mode
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import Sidebar from './Sidebar';
import AppTour from '@/components/ui/AppTour';
import { Bars3Icon, BellIcon, SunIcon, MoonIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';
import { Toaster } from 'react-hot-toast';

export default function DashboardLayout({ children, title = 'Dashboard' }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  // Initialise dark mode from localStorage (runs once on mount)
  useEffect(() => {
    const saved = localStorage.getItem('rf-dark');
    const prefer = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved !== null ? saved === 'true' : prefer;
    setDark(initial);
    document.documentElement.classList.toggle('dark', initial);
  }, []);

  // Show tour automatically for first-time users
  useEffect(() => {
    if (!user) return;
    const seen = localStorage.getItem('rf-tour-seen');
    if (!seen) {
      setTourOpen(true);
      localStorage.setItem('rf-tour-seen', 'true');
    }
  }, [user]);

  // Apply dark class + persist whenever toggle changes
  const toggleDark = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('rf-dark', String(next));
      return next;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading ReachFlow…</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
          },
        }}
      />

      <AppTour open={tourOpen} onClose={() => setTourOpen(false)} />

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full z-50">
            <Sidebar mobile onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header
          className="px-4 lg:px-8 py-4 flex items-center justify-between flex-shrink-0 border-b"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg transition-colors"
              style={{ color: 'var(--text-muted)' }}
              onClick={() => setSidebarOpen(true)}
            >
              <Bars3Icon className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>{title}</h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Tour button */}
            <button
              onClick={() => setTourOpen(true)}
              className="p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
              style={{ color: 'var(--text-muted)' }}
              title="App tour & setup guide"
            >
              <QuestionMarkCircleIcon className="w-5 h-5" />
            </button>
            {/* Dark mode toggle */}
            <button
              onClick={toggleDark}
              className="p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
              style={{ color: 'var(--text-muted)' }}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark
                ? <SunIcon className="w-5 h-5 text-amber-400" />
                : <MoonIcon className="w-5 h-5" />
              }
            </button>
            <button
              className="p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
              style={{ color: 'var(--text-muted)' }}
            >
              <BellIcon className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
