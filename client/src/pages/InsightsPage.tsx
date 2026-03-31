import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Select } from '../components/Select';
import { Pill } from '../components/Pill';
import * as studentsApi from '../api/students';
import * as analyticsApi from '../api/analytics';
import type { GapsResponse, StudentCategory, StudentRecommendationResponse } from '../types';

function LevelBadge({ category }: { category: StudentCategory }) {
  const base = 'rounded-full border px-3 py-1 text-xs font-extrabold';
  if (category === 'Weak') return <span className={`${base} border-red-200 bg-red-50 text-red-700`}>Weak</span>;
  if (category === 'Average') return <span className={`${base} border-amber-200 bg-amber-50 text-amber-800`}>Average</span>;
  return <span className={`${base} border-emerald-200 bg-emerald-50 text-emerald-700`}>Strong</span>;
}

function StudentRow({
  name,
  meta,
  onClick,
}: {
  name: string;
  meta: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl border border-slate-200 bg-white px-4 py-4 hover:bg-slate-50"
    >
      <div className="text-base font-semibold text-slate-900">{name}</div>
      <div className="text-xs text-slate-600">{meta}</div>
    </button>
  );
}

export function InsightsPage() {
  const [classes, setClasses] = useState<string[]>([]);
  const [className, setClassName] = useState<string>('');

  const [gaps, setGaps] = useState<GapsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [rec, setRec] = useState<StudentRecommendationResponse | null>(null);

  const classOptions = useMemo(() => {
    const base = [{ value: '', label: 'All Classes' }];
    return base.concat(classes.map((c) => ({ value: c, label: c })));
  }, [classes]);

  useEffect(() => {
    (async () => {
      const cls = await studentsApi.fetchClasses();
      setClasses(cls);
    })().catch(() => setClasses([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSelectedStudentId(null);
    setRec(null);

    (async () => {
      const g = await analyticsApi.fetchGaps(className || undefined);
      if (cancelled) return;
      setGaps(g);
      setLoading(false);
    })().catch(() => {
      if (cancelled) return;
      setGaps(null);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [className]);

  useEffect(() => {
    if (!selectedStudentId) return;
    let cancelled = false;

    (async () => {
      const r = await analyticsApi.fetchStudentRecommendations(selectedStudentId);
      if (cancelled) return;
      setRec(r);
    })().catch(() => {
      if (cancelled) return;
      setRec(null);
    });

    return () => {
      cancelled = true;
    };
  }, [selectedStudentId]);

  const groups = gaps?.groups;

  function renderGroup(title: string, category: StudentCategory) {
    const list = groups?.[category] ?? [];
    return (
      <Card title={title}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LevelBadge category={category} />
            <div className="text-sm font-semibold text-slate-700">{list.length} students</div>
          </div>
          <div className="hidden sm:block">
            <Pill category={category} />
          </div>
        </div>
        <div className="mt-3 space-y-2">
          {list.length === 0 ? (
            <div className="text-sm text-slate-700">No students in this group.</div>
          ) : (
            list.map((s) => (
              <StudentRow
                key={s.id}
                name={s.name}
                meta={`${s.className}${s.rollNo ? ` • Roll ${s.rollNo}` : ''}`}
                onClick={() => setSelectedStudentId(s.id)}
              />
            ))
          )}
        </div>
      </Card>
    );
  }

  if (loading) {
    return <div className="text-base font-semibold text-slate-700">Loading…</div>;
  }

  return (
    <>
      <div>
        <div className="text-xl font-extrabold text-slate-900">Learning Gaps</div>
        <div className="text-sm font-semibold text-slate-600">Grouped by level so you can act fast.</div>
      </div>

      <Card>
        <Select label="Class" value={className} onChange={setClassName} options={classOptions} />
      </Card>

      <Card title="Class summary (common gaps)">
        <ul className="space-y-2">
          {(gaps?.commonGaps ?? ['No data']).map((g, idx) => (
            <li key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-semibold text-slate-800">
              {g}
            </li>
          ))}
        </ul>
      </Card>

      {renderGroup('Weak students', 'Weak')}
      {renderGroup('Average students', 'Average')}
      {renderGroup('Strong students', 'Strong')}

      <Card title="AI Recommendation Panel">
        {!rec ? (
          <div className="text-sm text-slate-700">
            Select a student from any group to see suggested activities.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-base font-extrabold text-slate-900">{rec.student.name}</div>
                <div className="text-xs text-slate-600">{rec.student.className}{rec.student.rollNo ? ` • Roll ${rec.student.rollNo}` : ''}</div>
              </div>
              <LevelBadge category={rec.recommendation.category} />
            </div>

            <div>
              <div className="text-sm font-bold text-slate-900 mb-1">Suggested activities</div>
              <ul className="list-disc pl-5 text-sm text-slate-800 space-y-1">
                {rec.recommendation.suggestedActivities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-sm font-bold text-slate-900 mb-1">Practice worksheets</div>
              <ul className="list-disc pl-5 text-sm text-slate-800 space-y-1">
                {rec.recommendation.practiceWorksheets.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-sm font-bold text-slate-900 mb-1">Daily learning plan</div>
              <ol className="list-decimal pl-5 text-sm text-slate-800 space-y-1">
                {rec.recommendation.dailyPlan.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-600">
              Color guide: <span className="text-red-700 font-extrabold">Red</span> = Weak •{' '}
              <span className="text-amber-800 font-extrabold">Yellow</span> = Average •{' '}
              <span className="text-emerald-700 font-extrabold">Green</span> = Strong
            </div>
          </div>
        )}
      </Card>
    </>
  );
}
