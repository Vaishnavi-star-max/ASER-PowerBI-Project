import { useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Select } from '../components/Select';
import { StatCard } from '../components/StatCard';
import { SimpleLineChart } from '../components/Charts';

type Year = '2018' | '2022' | '2024';

type StudentRow = {
  name: string;
  readingScore: number;
  arithmeticScore: number;
};

function statusFor(row: StudentRow) {
  const weak = row.readingScore < 50 || row.arithmeticScore < 50;
  return weak ? 'Needs Improvement' : 'Good';
}

function pctPill(tone: 'blue' | 'orange', value: number) {
  const base =
    tone === 'blue'
      ? 'border-blue-100 bg-blue-50 text-blue-700'
      : 'border-orange-100 bg-orange-50 text-orange-700';
  return (
    <span className={`rounded-full border px-2.5 py-1 text-xs font-extrabold ${base}`}>{value}%</span>
  );
}

function Chip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'rounded-full border px-3 py-1.5 text-xs font-extrabold transition-colors ' +
        (active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50')
      }
    >
      {label}
    </button>
  );
}

export function TeacherDashboardPage() {
  const [year, setYear] = useState<Year>('2024');
  const [classSection, setClassSection] = useState<string>('Class 3');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<'name' | 'reading' | 'arithmetic' | 'status'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const classOptions = useMemo(
    () => [
      { value: 'Class 1', label: 'Class 1' },
      { value: 'Class 2', label: 'Class 2' },
      { value: 'Class 3', label: 'Class 3' },
    ],
    []
  );

  const students: StudentRow[] = useMemo(
    () => [
      { name: 'Aarav', readingScore: 62, arithmeticScore: 58 },
      { name: 'Diya', readingScore: 44, arithmeticScore: 61 },
      { name: 'Ishaan', readingScore: 73, arithmeticScore: 48 },
      { name: 'Meera', readingScore: 55, arithmeticScore: 69 },
      { name: 'Kabir', readingScore: 39, arithmeticScore: 41 },
      { name: 'Saanvi', readingScore: 66, arithmeticScore: 72 },
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q ? students.filter((s) => s.name.toLowerCase().includes(q)) : students;

    const dir = sortDir === 'asc' ? 1 : -1;
    const sorted = [...base].sort((a, b) => {
      if (sortKey === 'name') return dir * a.name.localeCompare(b.name);
      if (sortKey === 'reading') return dir * (a.readingScore - b.readingScore);
      if (sortKey === 'arithmetic') return dir * (a.arithmeticScore - b.arithmeticScore);
      const as = statusFor(a);
      const bs = statusFor(b);
      return dir * as.localeCompare(bs);
    });
    return sorted;
  }, [query, sortDir, sortKey, students]);

  const selected = useMemo(() => {
    if (!selectedName) return null;
    return students.find((s) => s.name === selectedName) ?? null;
  }, [selectedName, students]);

  const avgReading = Math.round(students.reduce((a, s) => a + s.readingScore, 0) / students.length);
  const avgArithmetic = Math.round(students.reduce((a, s) => a + s.arithmeticScore, 0) / students.length);
  const weakCount = students.filter((s) => statusFor(s) === 'Needs Improvement').length;

  const alerts = useMemo(() => {
    const readingBelow = students.filter((s) => s.readingScore < 50).length;
    const subtractionStruggle = students.filter((s) => s.arithmeticScore < 50).length;
    return [
      `${readingBelow} students below reading benchmark`,
      `${subtractionStruggle} students struggling in subtraction`,
    ];
  }, [students]);

  const trendData = useMemo(() => {
    const base = year === '2018' ? 42 : year === '2022' ? 52 : 60;
    return {
      points: Array.from({ length: 14 }).map((_, i) => ({
        date: `Day ${i + 1}`,
        reading: Math.max(0, Math.min(100, base + Math.round((i - 6) * 1.1))),
        subtraction: Math.max(0, Math.min(100, base - 6 + Math.round((i - 6) * 0.9))),
      })),
    };
  }, [year]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xl font-extrabold text-slate-900">Teacher Dashboard</div>
          <div className="text-sm font-semibold text-slate-600">Student-level performance tracking</div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-700">Reading</span>
          <span className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-extrabold text-orange-700">Arithmetic</span>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <div className="mb-1 text-sm font-semibold text-slate-700">Year</div>
            <div className="flex flex-wrap gap-2">
              <Chip active={year === '2018'} label="2018" onClick={() => setYear('2018')} />
              <Chip active={year === '2022'} label="2022" onClick={() => setYear('2022')} />
              <Chip active={year === '2024'} label="2024" onClick={() => setYear('2024')} />
            </div>
            <div className="mt-2 text-xs font-semibold text-slate-500">Tap to switch years.</div>
          </div>

          <Select label="Class / Section" value={classSection} onChange={setClassSection} options={classOptions} />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <StatCard label="Avg Reading Level (Class)" value={`${avgReading}%`} />
        <StatCard label="Avg Arithmetic Level" value={`${avgArithmetic}%`} />
        <StatCard label="Weak Students" value={String(weakCount)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card title="My Students">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <label className="block w-full sm:max-w-xs">
                <div className="mb-1 text-sm font-semibold text-slate-700">Search</div>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Search by student name…"
                  aria-label="Search students"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <Select
                  label="Sort by"
                  value={sortKey}
                  onChange={(v) => setSortKey(v as typeof sortKey)}
                  options={[
                    { value: 'name', label: 'Name' },
                    { value: 'reading', label: 'Reading' },
                    { value: 'arithmetic', label: 'Arithmetic' },
                    { value: 'status', label: 'Status' },
                  ]}
                />
                <Select
                  label="Direction"
                  value={sortDir}
                  onChange={(v) => setSortDir(v as typeof sortDir)}
                  options={[
                    { value: 'asc', label: 'Ascending' },
                    { value: 'desc', label: 'Descending' },
                  ]}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="text-xs font-extrabold text-slate-500">
                    <th className="py-2 pr-3">Student Name</th>
                    <th className="py-2 pr-3">Reading Score</th>
                    <th className="py-2 pr-3">Arithmetic Score</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => {
                    const status = statusFor(s);
                    return (
                      <tr
                        key={s.name}
                        className={
                          'text-sm font-semibold text-slate-800 cursor-pointer transition-colors ' +
                          (selectedName === s.name ? 'bg-slate-50' : 'hover:bg-slate-50')
                        }
                        onClick={() => setSelectedName(s.name)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setSelectedName(s.name);
                        }}
                        aria-label={`View details for ${s.name}`}
                      >
                        <td className="py-3 pr-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold text-slate-900">{s.name}</span>
                            <span className="text-xs font-extrabold text-slate-400">Details</span>
                          </div>
                        </td>
                        <td className="py-3 pr-3">{pctPill('blue', s.readingScore)}</td>
                        <td className="py-3 pr-3">{pctPill('orange', s.arithmeticScore)}</td>
                        <td className="py-3">
                          <span
                            className={
                              'rounded-full border px-2.5 py-1 text-xs font-extrabold ' +
                              (status === 'Good'
                                ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                                : 'border-amber-200 bg-amber-50 text-amber-800')
                            }
                          >
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filtered.length === 0 ? (
              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
                No students match “{query.trim()}”.
              </div>
            ) : null}

            <div className="mt-2 text-xs font-semibold text-slate-500">Tip: click a row to see quick actions.</div>
          </Card>

          <Card title="Progress Chart">
            <SimpleLineChart data={trendData.points as any} />
            <div className="mt-2 text-xs font-semibold text-slate-500">Mock trend data by selected year.</div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Alerts">
            <div className="space-y-2">
              {alerts.map((a) => (
                <div key={a} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="text-xs font-extrabold text-amber-900">Alert</div>
                  <div className="text-sm font-semibold text-amber-800">{a}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Student Focus">
            {!selected ? (
              <div className="text-sm font-semibold text-slate-700">Select a student to view a quick summary.</div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-extrabold text-slate-900">{selected.name}</div>
                    <div className="text-xs font-semibold text-slate-500">
                      {classSection} • {year}
                    </div>
                  </div>
                  <span
                    className={
                      'rounded-full border px-3 py-1 text-xs font-extrabold ' +
                      (statusFor(selected) === 'Good'
                        ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                        : 'border-amber-200 bg-amber-50 text-amber-800')
                    }
                  >
                    {statusFor(selected)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 p-3">
                    <div className="text-xs font-extrabold text-blue-700">Reading</div>
                    <div className="text-lg font-extrabold text-slate-900">{selected.readingScore}%</div>
                    <div className="text-xs font-semibold text-slate-600">Target: 60%+</div>
                  </div>
                  <div className="rounded-2xl border border-orange-100 bg-orange-50 p-3">
                    <div className="text-xs font-extrabold text-orange-700">Arithmetic</div>
                    <div className="text-lg font-extrabold text-slate-900">{selected.arithmeticScore}%</div>
                    <div className="text-xs font-semibold text-slate-600">Target: 60%+</div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-xs font-extrabold text-slate-600">Suggested next step</div>
                  <div className="text-sm font-semibold text-slate-800">
                    {selected.readingScore < 50
                      ? 'Do 10 minutes phonics practice daily, then reassess after 1 week.'
                      : selected.arithmeticScore < 50
                        ? 'Run subtraction drills (2-digit) for 10 minutes daily.'
                        : 'Keep the current plan; assign a mixed practice worksheet.'}
                  </div>
                </div>
              </div>
            )}
          </Card>

          <Card title="AI Recommendations">
            <div className="space-y-3">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                <div className="text-xs font-extrabold text-blue-700">Personalized</div>
                <div className="text-sm font-semibold text-slate-800">Focus on phonics for 10 students.</div>
              </div>
              <div className="rounded-xl border border-orange-100 bg-orange-50 p-3">
                <div className="text-xs font-extrabold text-orange-700">Personalized</div>
                <div className="text-sm font-semibold text-slate-800">Practice subtraction drills for weak students.</div>
              </div>
              <div className="text-xs font-semibold text-slate-500">
                Scope: {classSection} • {year}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
