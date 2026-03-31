import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { Student } from '../models/Student.js';
import { Assessment, type AssessmentDoc, type StudentCategory } from '../models/Assessment.js';
import { canDoSubtraction } from '../utils/classify.js';
import { recommendationsFor } from '../utils/recommendations.js';

const router = Router();

function toDateKey(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

async function latestAssessmentsByStudent(className?: string) {
  const match: Record<string, unknown> = {};
  if (className) match.className = className;

  const latest = await Assessment.aggregate<AssessmentDoc>([
    { $match: match },
    { $sort: { studentId: 1, assessedAt: -1, createdAt: -1 } },
    {
      $group: {
        _id: '$studentId',
        doc: { $first: '$$ROOT' },
      },
    },
    { $replaceRoot: { newRoot: '$doc' } },
  ]);

  const map = new Map<string, AssessmentDoc>();
  for (const a of latest) map.set(String(a.studentId), a);
  return map;
}

router.get('/dashboard', requireAuth, async (req, res) => {
  const className = typeof req.query.class === 'string' ? req.query.class : undefined;

  const studentQuery = className ? { className } : {};
  const students = await Student.find(studentQuery).sort({ rollNo: 1, name: 1 });
  const totalStudents = students.length;

  const latestByStudent = await latestAssessmentsByStudent(className);

  let readingAtOrAbove = 0;
  let subtractionOk = 0;
  const weakStudents: Array<{ id: string; name: string; className: string; rollNo?: number } & { category: StudentCategory | 'Not Assessed' }> = [];

  for (const s of students) {
    const a = latestByStudent.get(String(s._id));
    if (!a) {
      weakStudents.push({
        id: String(s._id),
        name: s.name,
        className: s.className,
        rollNo: s.rollNo ?? undefined,
        category: 'Not Assessed',
      });
      continue;
    }

    if (a.readingLevel === 'At' || a.readingLevel === 'Above') readingAtOrAbove += 1;
    if (canDoSubtraction(a.arithmeticLevel)) subtractionOk += 1;

    if (a.category === 'Weak') {
      weakStudents.push({
        id: String(s._id),
        name: s.name,
        className: s.className,
        rollNo: s.rollNo ?? undefined,
        category: a.category,
      });
    }
  }

  const readingAtLevelPct = totalStudents === 0 ? 0 : Math.round((readingAtOrAbove / totalStudents) * 100);
  const subtractionPct = totalStudents === 0 ? 0 : Math.round((subtractionOk / totalStudents) * 100);

  return res.json({
    totalStudents,
    readingAtLevelPct,
    subtractionPct,
    weakStudents,
    bar: [
      { label: 'Reading at level', value: readingAtLevelPct },
      { label: 'Can do subtraction', value: subtractionPct },
    ],
  });
});

router.get('/trends', requireAuth, async (req, res) => {
  const className = typeof req.query.class === 'string' ? req.query.class : undefined;

  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - 13);
  start.setHours(0, 0, 0, 0);

  const match: Record<string, unknown> = {
    assessedAt: { $gte: start, $lte: now },
  };
  if (className) match.className = className;

  const rows = await Assessment.aggregate<{ _id: string; total: number; readingAt: number; subtractionOk: number }>([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$assessedAt' } },
        total: { $sum: 1 },
        readingAt: {
          $sum: {
            $cond: [{ $in: ['$readingLevel', ['At', 'Above']] }, 1, 0],
          },
        },
        subtractionOk: {
          $sum: {
            $cond: [{ $in: ['$arithmeticLevel', ['Basic', 'Good']] }, 1, 0],
          },
        },
      },
    },
  ]);

  const byDay = new Map<string, { total: number; readingAt: number; subtractionOk: number }>();
  for (const r of rows) byDay.set(r._id, { total: r.total, readingAt: r.readingAt, subtractionOk: r.subtractionOk });

  const points: Array<{ date: string; readingAtPct: number; subtractionPct: number }> = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = toDateKey(d);
    const agg = byDay.get(key) ?? { total: 0, readingAt: 0, subtractionOk: 0 };
    points.push({
      date: key,
      readingAtPct: agg.total === 0 ? 0 : Math.round((agg.readingAt / agg.total) * 100),
      subtractionPct: agg.total === 0 ? 0 : Math.round((agg.subtractionOk / agg.total) * 100),
    });
  }

  return res.json({ points });
});

router.get('/gaps', requireAuth, async (req, res) => {
  const className = typeof req.query.class === 'string' ? req.query.class : undefined;

  const students = await Student.find(className ? { className } : {}).sort({ rollNo: 1, name: 1 });
  const latestByStudent = await latestAssessmentsByStudent(className);

  const groups: Record<StudentCategory, Array<{ id: string; name: string; className: string; rollNo?: number }>> = {
    Weak: [],
    Average: [],
    Strong: [],
  };

  let belowReading = 0;
  let cannotMath = 0;

  for (const s of students) {
    const a = latestByStudent.get(String(s._id));
    const category: StudentCategory = a?.category ?? 'Weak';

    if (a?.readingLevel === 'Below') belowReading += 1;
    if (a?.arithmeticLevel === 'Cannot') cannotMath += 1;

    groups[category].push({
      id: String(s._id),
      name: s.name,
      className: s.className,
      rollNo: s.rollNo ?? undefined,
    });
  }

  const commonGaps: string[] = [];
  if (belowReading > 0) commonGaps.push(`${belowReading} students need basic reading support`);
  if (cannotMath > 0) commonGaps.push(`${cannotMath} students need number/subtraction basics`);
  if (commonGaps.length === 0) commonGaps.push('No major gap detected in recent data');

  return res.json({ groups, commonGaps, totalStudents: students.length });
});

router.get('/recommendations/student/:id', requireAuth, async (req, res) => {
  const studentId = req.params.id;
  const student = await Student.findById(studentId);
  if (!student) return res.status(404).json({ message: 'Student not found.' });

  const latest = await Assessment.findOne({ studentId }).sort({ assessedAt: -1, createdAt: -1 });
  const category: StudentCategory = latest?.category ?? 'Weak';

  return res.json({
    student: { id: String(student._id), name: student.name, className: student.className, rollNo: student.rollNo ?? undefined },
    recommendation: recommendationsFor(category),
  });
});

export default router;
