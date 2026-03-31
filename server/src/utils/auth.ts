import jwt from 'jsonwebtoken';
import { env } from '../config.js';
import type { UserRole } from '../models/User.js';

export type JwtPayload = {
  sub: string;
  role: UserRole;
  name: string;
  email: string;
};

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}
