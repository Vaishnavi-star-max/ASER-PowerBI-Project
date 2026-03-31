import { http } from './http';
import type { User } from '../types';

export async function login(email: string, password: string) {
  const res = await http.post<{ token: string; user: User }>('/api/auth/login', { email, password });
  return res.data;
}

export async function register(name: string, email: string, password: string, role: string) {
  const res = await http.post<{ token: string; user: User }>('/api/auth/register', { name, email, password, role });
  return res.data;
}

export async function me() {
  const res = await http.get<{ user: { sub: string; role: string; name: string; email: string } }>('/api/auth/me');
  return res.data;
}
