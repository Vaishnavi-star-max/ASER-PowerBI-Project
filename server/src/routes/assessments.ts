import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, type AuthedRequest } from '../middleware/requireAuth.js';
import { Student } from '../models/Student.js';
import { Assessment } from '../models/Assessment.js';
import { classify } from '../utils/classify.js';

const router = Router();

const createSchema = z.object({
  offlineId: z.string().min(1).optional(),
  studentId: z.string().min(1),
  className: z.string().min(1),
  readingLevel: z.enum(['Below', 'At', 'Above']),
  arithmeticLevel: z.enum(['Cannot', 'Basic', 'Good']),
  assessedAt: z.coerce.date().optional(),
});

router.post('/', requireAuth, async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid assessment.' });
  if (!req.user) return res.status(401).json({ message: 'Please login again.' });

  const { offlineId, studentId, className, readingLevel, arithmeticLevel, assessedAt } = parsed.data;

  const student = await Student.findById(studentId);
  if (!student) return res.status(404).json({ message: 'Student not found.' });

  const category = classify(readingLevel, arithmeticLevel);

  if (offlineId) {
    const existing = await Assessment.findOne({ teacherId: req.user.sub, offlineId });
    if (existing) return res.json({ assessment: existing, deduped: true });
  }

  const assessment = await Assessment.create({
    offlineId,
    teacherId: req.user.sub,
    studentId: student._id,
    className,
    readingLevel,
    arithmeticLevel,
    category,
    assessedAt: assessedAt ?? new Date(),
  });

  return res.status(201).json({ assessment });
});

export default router;
