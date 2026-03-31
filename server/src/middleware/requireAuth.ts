import type { NextFunction, Request, Response } from 'express';
import { verifyToken, type JwtPayload } from '../utils/auth.js';

export type AuthedRequest = Request & { user?: JwtPayload };

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.header('authorization');
  if (!header?.toLowerCase().startsWith('bearer ')) {
    return res.status(401).json({ message: 'Please login again.' });
  }

  try {
    const token = header.slice('bearer '.length);
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: 'Please login again.' });
  }
}

export function requireRole(role: 'teacher' | 'admin') {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Please login again.' });
    if (req.user.role !== role) return res.status(403).json({ message: 'Not allowed.' });
    next();
  };
}
