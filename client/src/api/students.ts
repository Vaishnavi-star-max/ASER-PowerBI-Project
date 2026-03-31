import { http } from './http';
import type { Student } from '../types';

export async function fetchClasses() {
  const res = await http.get<{ classes: string[] }>('/api/students/classes');
  return res.data.classes;
}

export async function fetchStudents(className?: string) {
  const res = await http.get<{ students: Student[] }>('/api/students', {
    params: className ? { class: className } : undefined,
  });
  return res.data.students;
}
