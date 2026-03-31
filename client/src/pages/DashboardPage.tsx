import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Select } from '../components/Select';
import { StatCard } from '../components/StatCard';
import { SimpleBarChart, SimpleLineChart } from '../components/Charts';
import * as studentsApi from '../api/students';
import * as analyticsApi from '../api/analytics';
import type { DashboardResponse, TrendsResponse } from '../types';

export function DashboardPage() {
  const [classes, setClasses] = useState<string[]>([]);
  const [className, setClassName] = useState<string>('');
  const [dash, setDash] = useState<DashboardResponse | null>(null);
  const [trends, setTrends] = useState<TrendsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [year, setYear] = useState<'2018' | '2022' | '2024'>('2024');
  const [stateName, setStateName] = useState<string>('All States');

  const classOptions = useMemo(() => {
    const base = [{ value: '', label: 'All Classes' }];
    return base.concat(classes.map((c) => ({ value: c, label: c })));
  }, [classes]);

  const yearOptions = useMemo(
    () => [
      { value: '2018', label: '2018' },
      { value: '2022', label: '2022' },
      { value: '2024', label: '2024' },
    ],
    []
  );

  const stateOptions = useMemo(
    () => [
      { value: 'All States', label: 'All States' },
      { value: 'Tamil Nadu', label: 'Tamil Nadu' },
      { value: 'Telangana', label: 'Telangana' },
      { value: 'Karnataka', label: 'Karnataka' },
      { value: 'Maharashtra', label: 'Maharashtra' },
    ],
    []
  );

  useEffect(() => {
    (async () => {
      const cls = await studentsApi.fetchClasses();
      setClasses(cls);
    })().catch(() => setClasses([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    (async () => {
      const [d, t] = await Promise.all([
        analyticsApi.fetchDashboard(className || undefined),
        analyticsApi.fetchTrends(className || undefined),
      ]);
      if (cancelled) return;
      setDash(d);
      setTrends(t);
      setLoading(false);
    })().catch(() => {
      if (cancelled) return;
      setError('Unable to load dashboard.');
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [className]);

  if (loading) {
    return <div className="text-base font-semibold text-slate-700">Loading…</div>;
  }

  if (error || !dash || !trends) {
    return (
      <Card title="Dashboard">
        <div className="text-base font-semibold text-red-700">{error ?? 'Error'}</div>
      </Card>
    );
  }

  const lowPerformingCount = dash.weakStudents.filter((s) => s.category === 'Weak').length;
  const stateIndex = Math.max(0, Math.min(100, Math.round((dash.readingAtLevelPct + dash.subtractionPct) / 2)));

  const alerts = [
    'Tamil Nadu: Reading below 15%',
    'Telangana: Critical improvement needed',
  ];

  return (
    <>
      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Select label="Year" value={year} onChange={(v) => setYear(v as typeof year)} options={yearOptions} />
          <Select label="State" value={stateName} onChange={setStateName} options={stateOptions} />
          <Select label="Class" value={className} onChange={setClassName} options={classOptions} />
        </div>
        <div className="mt-3 text-xs font-semibold text-slate-500">
          Filters are interactive in UI; backend currently filters by class.
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <StatCard label="Average Reading Level (%)" value={`${dash.readingAtLevelPct}%`} />
        <StatCard label="Average Arithmetic Level (%)" value={`${dash.subtractionPct}%`} />
        <StatCard label="Low-Performing Students" value={String(lowPerformingCount)} />
        <StatCard label="State Performance Index" value={`${stateIndex}%`} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card title="Learning Trends Over Time">
            <SimpleLineChart data={trends.points} />
            <div className="mt-2 text-xs text-slate-600">
              Blue: Reading • Orange: Arithmetic • Selected year: {year}
            </div>
          </Card>

          <Card title={`State-wise Learning Gap (${year})`}>
            <SimpleBarChart data={dash.bar} />
            <div className="mt-2 text-xs text-slate-600">Compare regions (demo uses available bar data).</div>
          </Card>

          <Card title="Reading vs Arithmetic Performance">
            <SimpleBarChart data={dash.bar} />
            <div className="mt-2 text-xs text-slate-600">Dual-metric comparison (demo visualization).</div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Alerts">
            <div className="space-y-2">
              {alerts.map((a) => (
                <div key={a} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="text-sm font-extrabold text-amber-900">Warning</div>
                  <div className="text-sm font-semibold text-amber-800">{a}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="AI Insights">
            <div className="space-y-3">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                <div className="text-xs font-extrabold text-blue-700">Recommendation</div>
                <div className="text-sm font-semibold text-slate-800">
                  Students in this region struggle with reading — recommend phonics training.
                </div>
              </div>
              <div className="rounded-xl border border-orange-100 bg-orange-50 p-3">
                <div className="text-xs font-extrabold text-orange-700">Recommendation</div>
                <div className="text-sm font-semibold text-slate-800">
                  Focus on subtraction practice for Grade 3 students.
                </div>
              </div>
              <div className="text-xs font-semibold text-slate-500">
                Selected scope: {stateName} • {className ? className : 'All Classes'}
              </div>
            </div>
          </Card>

          <Card title="Low-performing students">
            {dash.weakStudents.length === 0 ? (
              <div className="text-sm text-slate-700">No weak students in latest data.</div>
            ) : (
              <ul className="space-y-2">
                {dash.weakStudents.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">{s.name}</div>
                      <div className="text-xs font-semibold text-slate-500">
                        {s.className}
                        {s.rollNo ? ` • Roll ${s.rollNo}` : ''}
                      </div>
                    </div>
                    <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-extrabold text-red-700">
                      Weak
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
