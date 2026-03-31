import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Select } from '../components/Select';
import { Button } from '../components/Button';
import { useOnline } from '../hooks/useOnline';
import * as studentsApi from '../api/students';
import { createAssessment } from '../api/assessments';
import type { ArithmeticLevel, ReadingLevel, Student } from '../types';
import { addPending } from '../offline/sync';
import { makeOfflineId } from '../offline/db';

export function AssessmentPage() {
  const online = useOnline();
  const [classes, setClasses] = useState<string[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [className, setClassName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>('Below');
  const [arithmeticLevel, setArithmeticLevel] = useState<ArithmeticLevel>('Cannot');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const cls = await studentsApi.fetchClasses();
      setClasses(cls);
      if (cls.length > 0) setClassName(cls[0]);
    })().catch(() => setClasses([]));
  }, []);

  useEffect(() => {
    if (!className) return;
    let cancelled = false;
    setStudents([]);
    setStudentId('');

    (async () => {
      const st = await studentsApi.fetchStudents(className);
      if (cancelled) return;
      setStudents(st);
      if (st.length > 0) setStudentId(st[0]._id);
    })().catch(() => {
      if (cancelled) return;
      setStudents([]);
    });

    return () => {
      cancelled = true;
    };
  }, [className]);

  const classOptions = useMemo(() => classes.map((c) => ({ value: c, label: c })), [classes]);
  const studentOptions = useMemo(
    () => students.map((s) => ({ value: s._id, label: s.rollNo ? `${s.rollNo}. ${s.name}` : s.name })),
    [students]
  );

  async function onSubmit() {
    setMessage(null);
    setError(null);
    if (!className) return setError('Please select class.');
    if (!studentId) return setError('Please select student.');

    setLoading(true);
    const offlineId = makeOfflineId();
    const assessedAt = new Date().toISOString();

    try {
      if (online) {
        await createAssessment({
          offlineId,
          className,
          studentId,
          readingLevel,
          arithmeticLevel,
          assessedAt,
        });
        setMessage('Saved.');
      } else {
        await addPending({
          offlineId,
          studentId,
          className,
          readingLevel,
          arithmeticLevel,
          assessedAt,
          createdAt: new Date().toISOString(),
        });
        setMessage('Saved offline. Will sync when online.');
      }

      // Quick reset for next student entry
      setReadingLevel('Below');
      setArithmeticLevel('Cannot');
    } catch {
      setError('Could not save. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card title="New assessment">
        <div className="space-y-3">
          <Select
            label="Select class"
            value={className}
            onChange={setClassName}
            options={classOptions.length ? classOptions : [{ value: '', label: 'No classes' }]}
            disabled={!classOptions.length}
          />

          <Select
            label="Select student"
            value={studentId}
            onChange={setStudentId}
            options={studentOptions.length ? studentOptions : [{ value: '', label: 'No students' }]}
            disabled={!studentOptions.length}
          />

          <Select
            label="Reading level"
            value={readingLevel}
            onChange={(v) => setReadingLevel(v as ReadingLevel)}
            options={[
              { value: 'Below', label: 'Below Std II' },
              { value: 'At', label: 'At Std II' },
              { value: 'Above', label: 'Above Std II' },
            ]}
          />

          <Select
            label="Arithmetic level"
            value={arithmeticLevel}
            onChange={(v) => setArithmeticLevel(v as ArithmeticLevel)}
            options={[
              { value: 'Cannot', label: 'Cannot do subtraction' },
              { value: 'Basic', label: 'Basic subtraction' },
              { value: 'Good', label: 'Good subtraction' },
            ]}
          />

          {message ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{message}</div> : null}
          {error ? <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div> : null}

          <Button fullWidth onClick={onSubmit} disabled={loading}>
            {loading ? 'Saving…' : 'Submit'}
          </Button>

          <div className="text-xs text-slate-600">Designed to take under 2 minutes. No typing required.</div>
        </div>
      </Card>

      <Card title="(Optional) Speech reading check">
        <div className="text-sm text-slate-700">
          This advanced feature can be added later (record audio and analyze fluency). For now, use the reading level dropdown.
        </div>
      </Card>
    </>
  );
}
