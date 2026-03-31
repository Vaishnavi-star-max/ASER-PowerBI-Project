import { http } from './http';
import type { ArithmeticLevel, ReadingLevel } from '../types';

export type CreateAssessmentRequest = {
  offlineId?: string;
  studentId: string;
  className: string;
  readingLevel: ReadingLevel;
  arithmeticLevel: ArithmeticLevel;
  assessedAt?: string;
};

export async function createAssessment(payload: CreateAssessmentRequest) {
  const res = await http.post('/api/assessments', payload);
  return res.data;
}
