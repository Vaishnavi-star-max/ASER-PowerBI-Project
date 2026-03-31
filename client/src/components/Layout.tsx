import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useOnline } from '../hooks/useOnline';
import { getPendingCount, syncPending } from '../offline/sync';

function NavButton({ to, label }: { to: string; label: string }) {
  const loc = useLocation();
  const active = loc.pathname === to;
  return (
    <Link
      to={to}
      className={
        'flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ' +
        (active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100')
      }
    >
      <span>{label}</span>
    </Link>
  );
}

function Icon({ name }: { name: 'bell' | 'user' }) {
  if (name === 'bell') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" />
        <path d="M9 17a3 3 0 0 0 6 0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M20 21a8 8 0 1 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const online = useOnline();
  const nav = useNavigate();
  const [pending, setPending] = useState<number>(0);
  const [syncing, setSyncing] = useState(false);

  const menu = user?.role === 'admin'
    ? [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin', label: 'State Analytics' },
        { to: '/admin', label: 'District Reports' },
        { to: '/admin', label: 'Alerts' },
        { to: '/admin', label: 'Policy Insights' },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/assessment', label: 'New assessment' },
        { to: '/insights', label: 'Student performance' },
        { to: '/insights', label: 'AI recommendations' },
      ];

  useEffect(() => {
    getPendingCount().then(setPending).catch(() => setPending(0));
  }, []);

  useEffect(() => {
    if (!online) return;
    let cancelled = false;

    (async () => {
      const count = await getPendingCount();
      if (count === 0) return;
      setSyncing(true);
      try {
        await syncPending();
      } catch {
        // ignore; will retry later
      } finally {
        if (!cancelled) {
          const next = await getPendingCount().catch(() => 0);
          setPending(next);
          setSyncing(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [online]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-slate-900 text-white grid place-items-center font-extrabold">S</div>
              <div>
                <div className="text-lg font-extrabold text-slate-900">ShikshaTrack</div>
                <div className="text-xs font-semibold text-slate-500">Foundational Learning Monitoring System</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className={`hidden sm:block text-xs font-semibold ${online ? 'text-emerald-700' : 'text-amber-700'}`}>
                {online ? 'Online' : 'Offline'}
                {pending > 0 ? ` • Pending: ${pending}` : ''}
                {syncing ? ' • Syncing…' : ''}
              </div>

              <button
                type="button"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Icon name="bell" />
              </button>

              <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <Icon name="user" />
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-slate-900">{user?.name ?? 'User'}</div>
                  <div className="text-xs font-semibold text-slate-500 capitalize">{user?.role ?? ''}</div>
                </div>
              </div>

              <button
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                onClick={() => {
                  logout();
                  nav('/login');
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[260px_1fr]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="mb-2 text-xs font-extrabold text-slate-500 px-2">Navigation</div>
            <div className="space-y-1">
              {menu.map((m) => (
                <NavButton key={m.label} to={m.to} label={m.label} />
              ))}
            </div>
          </aside>

          <main className="space-y-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
