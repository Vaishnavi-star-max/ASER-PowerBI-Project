import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useAuth } from '../auth/AuthContext';
import type { UserRole } from '../types';

export function SignupPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [role, setRole] = useState<UserRole>('teacher');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError('Name is required.');
    setError(null);
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, role);
      nav(role === 'admin' ? '/admin' : '/teacher');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign up failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2">
            <div className="h-8 w-8 rounded-2xl bg-slate-900 text-white grid place-items-center font-extrabold">S</div>
            <div className="text-left">
              <div className="text-base font-extrabold text-slate-900">ShikshaTrack</div>
              <div className="text-xs font-semibold text-slate-500">Foundational Learning Monitoring System</div>
            </div>
          </div>
          <div className="mt-4 text-sm font-semibold text-slate-600">
            Simple assessments • Works offline • Fast to use
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <div className="w-full max-w-xl">
            <Card title="Sign Up">
              <form className="space-y-3" onSubmit={onSubmit}>
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-slate-600">Role</div>
                  <div className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-extrabold text-slate-700 capitalize">
                    {role}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={
                      'rounded-xl border px-3 py-3 text-sm font-extrabold ' +
                      (role === 'teacher'
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50')
                    }
                  >
                    Teacher sign up
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={
                      'rounded-xl border px-3 py-3 text-sm font-extrabold ' +
                      (role === 'admin'
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50')
                    }
                  >
                    Admin sign up
                  </button>
                </div>

                <label className="block">
                  <div className="mb-1 text-sm font-semibold text-slate-700">Name</div>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </label>

                <label className="block">
                  <div className="mb-1 text-sm font-semibold text-slate-700">Email</div>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    required
                  />
                </label>

                <label className="block">
                  <div className="mb-1 text-sm font-semibold text-slate-700">Password</div>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-400"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    required
                    minLength={6}
                  />
                </label>

                {error ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>
                ) : null}

                <Button type="submit" fullWidth disabled={loading}>
                  {loading ? 'Creating account…' : 'Sign Up'}
                </Button>

                <div className="mt-4 text-center text-sm font-semibold text-slate-600">
                  Already have an account?{' '}
                  <Link to="/login" className="text-slate-900 hover:underline">
                    Login here
                  </Link>
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
