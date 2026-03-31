import { db, type PendingAssessment } from './db';
import { createAssessment } from '../api/assessments';

export async function getPendingCount() {
  return db.pendingAssessments.count();
}

export async function addPending(a: PendingAssessment) {
  await db.pendingAssessments.put(a);
}

export async function syncPending() {
  const items = await db.pendingAssessments.toArray();
  if (items.length === 0) return { synced: 0 };

  let synced = 0;
  for (const item of items) {
    await createAssessment({
      offlineId: item.offlineId,
      studentId: item.studentId,
      className: item.className,
      readingLevel: item.readingLevel,
      arithmeticLevel: item.arithmeticLevel,
      assessedAt: item.assessedAt,
    });
    await db.pendingAssessments.delete(item.offlineId);
    synced += 1;
  }

  return { synced };
}
