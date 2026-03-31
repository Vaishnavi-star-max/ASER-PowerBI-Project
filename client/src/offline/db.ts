import Dexie, { type Table } from 'dexie';
import type { ArithmeticLevel, ReadingLevel } from '../types';

export type PendingAssessment = {
  offlineId: string;
  studentId: string;
  className: string;
  readingLevel: ReadingLevel;
  arithmeticLevel: ArithmeticLevel;
  assessedAt: string;
  createdAt: string;
};

class ShikshaDb extends Dexie {
  pendingAssessments!: Table<PendingAssessment, string>;

  constructor() {
    super('shikshatrack');
    this.version(1).stores({
      pendingAssessments: 'offlineId, studentId, className, assessedAt, createdAt',
    });
  }
}

export const db = new ShikshaDb();

export function makeOfflineId() {
  // Stable enough for offline queue; avoids extra deps.
  return `off_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}
