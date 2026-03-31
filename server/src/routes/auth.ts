import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { signToken } from '../utils/auth.js';
import { requireAuth, type AuthedRequest } from '../middleware/requireAuth.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['teacher', 'admin']).optional().default('teacher'),
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid login.' });

  const { email, password } = parsed.data;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid login.' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid login.' });

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
    name: user.name,
    email: user.email,
  });

  return res.json({
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    },
  });
});

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid or missing fields.' });

  const { name, email, password, role } = parsed.data;
  
  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(400).json({ message: 'Email already exists.' });

  const passwordHash = await bcrypt.hash(password, 10);
  
  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
  });

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
    name: user.name,
    email: user.email,
  });

  return res.json({
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    },
  });
});

router.get('/me', requireAuth, async (req: AuthedRequest, res) => {
  return res.json({ user: req.user });
});

export default router;
