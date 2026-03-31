import { useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Select } from '../components/Select';
import { StatCard } from '../components/StatCard';
import { SimpleBarChart, SimpleLineChart } from '../components/Charts';

type Year = '2018' | '2022' | '2024';

type HeatCell = {
  name: string;
  reading: number;
  arithmetic: number;
};

function clampPct(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function AdminDashboardPage() {
  const [year, setYear] = useState<Year>('2024');
  const [stateName, setStateName] = useState<string>('All States');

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

  const kpis = useMemo(() => {
    const base = year === '2018' ? 41 : year === '2022' ? 52 : 60;
    const reading = clampPct(base + (stateName === 'All States' ? 0 : -6));
    const arithmetic = clampPct(base - 4 + (stateName === 'All States' ? 0 : -5));
    const lowStates = stateName === 'All States' ? 6 : 2;
    return { reading, arithmetic, lowStates };
  }, [year, stateName]);

  const trend = useMemo(() => {
    const base = year === '2018' ? 42 : year === '2022' ? 52 : 60;
    return Array.from({ length: 14 }).map((_, i) => ({
      date: `Day ${i + 1}`,
      reading: clampPct(base + (i - 6) * 1.0),
      subtraction: clampPct(base - 6 + (i - 6) * 0.9),
    }));
  }, [year]);

  const bars = useMemo(
    () => [
      { label: 'Tamil Nadu', reading: 14, subtraction: 22 },
      { label: 'Telangana', reading: 18, subtraction: 19 },
      { label: 'Karnataka', reading: 33, subtraction: 29 },
      { label: 'Maharashtra', reading: 39, subtraction: 34 },
      { label: 'Kerala', reading: 46, subtraction: 41 },
    ],
    []
  );

  const heat: HeatCell[] = useMemo(
    () => [
      { name: 'North', reading: 31, arithmetic: 27 },
      { name: 'South', reading: 22, arithmetic: 24 },
      { name: 'West', reading: 36, arithmetic: 33 },
      { name: 'East', reading: 28, arithmetic: 25 },
      { name: 'Central', reading: 26, arithmetic: 23 },
      { name: 'North-East', reading: 34, arithmetic: 30 },
    ],
    []
  );

  const alerts = useMemo(
    () => ['Tamil Nadu: Reading below national avg', 'Telangana: Critical intervention needed'],
    []
  );

  function HeatTile({ c }: { c: HeatCell }) {
    const score = (c.reading + c.arithmetic) / 2;
    const tone = score < 25 ? 'bg-red-50 border-red-200' : score < 32 ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200';
    const text = score < 25 ? 'text-red-800' : score < 32 ? 'text-amber-800' : 'text-emerald-800';
    return (
      <div className={`rounded-2xl border p-3 ${tone}`}>
        <div className="text-sm font-extrabold text-slate-900">{c.name}</div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-blue-100 bg-white/70 p-2">
            <div className="text-[11px] font-extrabold text-blue-700">Reading</div>
            <div className="text-sm font-extrabold text-slate-900">{c.reading}%</div>
          </div>
          <div className="rounded-xl border border-orange-100 bg-white/70 p-2">
            <div className="text-[11px] font-extrabold text-orange-700">Arithmetic</div>
            <div className="text-sm font-extrabold text-slate-900">{c.arithmetic}%</div>
          </div>
        </div>
        <div className={`mt-2 text-xs font-extrabold ${text}`}>Region score: {clampPct(score)}%</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xl font-extrabold text-slate-900">Admin Dashboard</div>
          <div className="text-sm font-semibold text-slate-600">State-level analytics for policy decisions</div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-700">Reading</span>
          <span className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-extrabold text-orange-700">Arithmetic</span>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Select label="Year" value={year} onChange={(v) => setYear(v as Year)} options={yearOptions} />
          <Select label="State" value={stateName} onChange={setStateName} options={stateOptions} />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <StatCard label="Avg Reading Level (State)" value={`${kpis.reading}%`} />
        <StatCard label="Avg Arithmetic Level" value={`${kpis.arithmetic}%`} />
        <StatCard label="Low-Performing Districts" value={String(kpis.lowStates)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card title="Learning Trends Over Time">
            <SimpleLineChart data={trend as any} />
            <div className="mt-2 text-xs font-semibold text-slate-500">Year vs performance (mock data).</div>
          </Card>

          <Card title={`State-wise Learning Gap (${year})`}>
            <SimpleBarChart data={bars as any} />
            <div className="mt-2 text-xs font-semibold text-slate-500">Compare states by reading and arithmetic (mock data).</div>
          </Card>

          <Card title="Reading vs Arithmetic Performance">
            <SimpleBarChart data={bars as any} />
            <div className="mt-2 text-xs font-semibold text-slate-500">Dual bars per state (mock visualization).</div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Heatmap / Region View">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {heat.map((c) => (
                <HeatTile key={c.name} c={c} />
              ))}
            </div>
            <div className="mt-2 text-xs font-semibold text-slate-500">Highlights low-performing regions.</div>
          </Card>

          <Card title="Alerts">
            <div className="space-y-2">
              {alerts.map((a) => (
                <div key={a} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="text-xs font-extrabold text-amber-900">Policy Alert</div>
                  <div className="text-sm font-semibold text-amber-800">{a}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Policy Insights">
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-xs font-extrabold text-slate-600">Insight</div>
                <div className="text-sm font-semibold text-slate-800">States with targeted intervention show faster recovery.</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-xs font-extrabold text-slate-600">Action</div>
                <div className="text-sm font-semibold text-slate-800">Prioritize phonics training and remedial math in the bottom quartile districts.</div>
              </div>
              <div className="text-xs font-semibold text-slate-500">Scope: {stateName} • {year}</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
