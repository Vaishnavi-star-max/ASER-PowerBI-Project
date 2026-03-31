import { Router } from 'express';
import { z } from 'zod';
import { Student } from '../models/Student.js';
import { requireAuth, requireRole } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const className = typeof req.query.class === 'string' ? req.query.class : undefined;
  const q = className ? { className } : {};
  const students = await Student.find(q).sort({ className: 1, rollNo: 1, name: 1 });
  return res.json({ students });
});

router.get('/classes', requireAuth, async (_req, res) => {
  const classes = await Student.distinct('className');
  classes.sort((a, b) => a.localeCompare(b));
  return res.json({ classes });
});

const createSchema = z.object({
  name: z.string().min(1),
  className: z.string().min(1),
  rollNo: z.number().int().positive().optional(),
});

router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid student.' });
  const student = await Student.create(parsed.data);
  return res.status(201).json({ student });
});

export default router;
